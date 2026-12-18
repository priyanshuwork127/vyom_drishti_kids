const express = require('express');
const SpaceContent = require('../models/SpaceContent');
const Feedback = require('../models/Feedback');
const ExperimentLog = require('../models/ExperimentLog');
const Mission = require('../models/Mission');
const Badge = require('../models/Badge');
const UserProgress = require('../models/UserProgress');
const Notification = require('../models/Notification');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('kid'));

router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user._id;
    const [
      totalExperiments,
      progressList,
      allMissions,
      latestDiscoveries,
      notifications,
    ] = await Promise.all([
      ExperimentLog.countDocuments({ userId }),
      UserProgress.find({ userId }).populate('earnedBadgeId'),
      Mission.find({ isActive: true, isAssignedToAllKids: true })
        .populate('rewardBadgeId')
        .sort({ createdAt: -1 })
        .limit(6),
      SpaceContent.find({ isPublished: true }).sort({ createdAt: -1 }).limit(4),
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(10),
    ]);

    const earnedBadges = progressList
      .filter((p) => p.earnedBadgeId)
      .map((p) => p.earnedBadgeId);

    const missionsWithProgress = allMissions.map((mission) => {
      const prog = progressList.find(
        (p) => p.missionId.toString() === mission._id.toString()
      );
      return {
        ...mission.toObject(),
        completedSteps: prog ? prog.completedSteps : 0,
        isCompleted: prog ? prog.isCompleted : false,
      };
    });

    return res.json({
      profile: {
        name: req.user.name,
        avatar: req.user.avatar,
        ageGroup: req.user.ageGroup,
      },
      stats: {
        totalExperiments,
        earnedBadgesCount: earnedBadges.length,
        completedMissionsCount: progressList.filter((p) => p.isCompleted).length,
      },
      earnedBadges,
      missions: missionsWithProgress,
      latestDiscoveries,
      notifications,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load Kid Dashboard.', error: error.message });
  }
});

// Only published content is visible to kids
router.get('/content', async (req, res) => {
  try {
    const query = { isPublished: true };
    if (req.query.category) query.category = req.query.category;

    const items = await SpaceContent.find(query)
      .select('-createdBy')
      .sort({ createdAt: -1 });
    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load space discoveries.', error: error.message });
  }
});

// Kids can only view their own feedback and admin responses
router.get('/feedback', async (req, res) => {
  try {
    const items = await Feedback.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load your feedback.', error: error.message });
  }
});

router.post('/feedback', async (req, res) => {
  try {
    const item = await Feedback.create({
      userId: req.user._id,
      category: req.body?.category,
      title: req.body?.title,
      message: req.body?.message,
      satisfactionRating: Number(req.body?.satisfactionRating || 5),
      status: 'pending',
    });
    return res.status(201).json({ item });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to submit feedback.' });
  }
});

router.get('/experiments', async (req, res) => {
  try {
    const items = await ExperimentLog.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(40);
    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load your experiments.', error: error.message });
  }
});

router.post('/experiments', async (req, res) => {
  try {
    const item = await ExperimentLog.create({
      userId: req.user._id,
      labName: req.body?.labName,
      activityTitle: req.body?.activityTitle,
      summary: req.body?.summary || '',
      metrics: req.body?.metrics || {},
    });
    return res.status(201).json({ item });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to log experiment.' });
  }
});

router.get('/missions', async (req, res) => {
  try {
    const [missions, progressList] = await Promise.all([
      Mission.find({ isActive: true, isAssignedToAllKids: true })
        .populate('rewardBadgeId')
        .sort({ createdAt: -1 }),
      UserProgress.find({ userId: req.user._id }),
    ]);

    const items = missions.map((mission) => {
      const prog = progressList.find(
        (p) => p.missionId.toString() === mission._id.toString()
      );
      return {
        ...mission.toObject(),
        completedSteps: prog ? prog.completedSteps : 0,
        isCompleted: prog ? prog.isCompleted : false,
      };
    });

    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load missions.', error: error.message });
  }
});

router.post('/missions/:id/progress', async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission || !mission.isActive) {
      return res.status(404).json({ message: 'Mission not found.' });
    }

    const existing = await UserProgress.findOne({
      userId: req.user._id,
      missionId: mission._id,
    });

    const nextSteps = Math.min(
      mission.totalSteps,
      (existing ? existing.completedSteps : 0) + 1
    );
    const isCompleted = nextSteps >= mission.totalSteps;

    const progress = await UserProgress.findOneAndUpdate(
      { userId: req.user._id, missionId: mission._id },
      {
        completedSteps: nextSteps,
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
        earnedBadgeId: isCompleted && mission.rewardBadgeId ? mission.rewardBadgeId : null,
      },
      { upsert: true, new: true }
    ).populate('earnedBadgeId');

    return res.json({ progress });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update mission progress.', error: error.message });
  }
});

router.get('/badges', async (req, res) => {
  try {
    const [allBadges, progressList] = await Promise.all([
      Badge.find().sort({ createdAt: -1 }),
      UserProgress.find({ userId: req.user._id, earnedBadgeId: { $ne: null } }),
    ]);

    const earnedIds = new Set(progressList.map((p) => p.earnedBadgeId.toString()));
    const items = allBadges.map((b) => ({
      ...b.toObject(),
      earned: earnedIds.has(b._id.toString()),
    }));

    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load badges.', error: error.message });
  }
});

module.exports = router;

