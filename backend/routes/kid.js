const express = require('express');
const mongoose = require('mongoose');
const SpaceContent = require('../models/SpaceContent');
const SpaceUpdate = require('../models/SpaceUpdate');
const LearningModule = require('../models/LearningModule');
const LearningProgress = require('../models/LearningProgress');
const ExperimentDefinition = require('../models/ExperimentDefinition');
const Feedback = require('../models/Feedback');
const ExperimentLog = require('../models/ExperimentLog');
const Mission = require('../models/Mission');
const Badge = require('../models/Badge');
const UserProgress = require('../models/UserProgress');
const Notification = require('../models/Notification');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireRole('kid'));

const LAB_NAMES = new Set([
  'Planet Lab',
  'Satellite Lab',
  'Solar System Playground',
  'Rocket Builder',
  'Space Knowledge Centre',
]);
const FEEDBACK_CATEGORIES = new Set([
  'New planet or space topic',
  'New experiment',
  'New game or activity',
  'Website improvement',
  'Report a problem',
  'General suggestion',
]);

function validObjectId(id) {
  return mongoose.isValidObjectId(id);
}

function publicLearningModule(module, progressIds = new Set()) {
  const value = module.toObject ? module.toObject() : module;
  return {
    ...value,
    id: value._id.toString(),
    lessons: (value.lessons || [])
      .filter((lesson) => lesson.status === 'published')
      .sort((a, b) => a.order - b.order)
      .map((lesson) => ({
        ...lesson,
        completed: progressIds.has(`${value._id}:${lesson.id}`),
      })),
  };
}

// Counts and recent activity are always scoped to the verified database user.
router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user._id;
    const [
      completedExperiments,
      logs,
      progressList,
      missions,
      latestDiscoveries,
      notifications,
      learningProgress,
      allLearningProgress,
      publishedModules,
      updates,
    ] = await Promise.all([
      ExperimentLog.countDocuments({ userId, $or: [{ status: 'completed' }, { status: { $exists: false } }] }),
      ExperimentLog.find({ userId }).sort({ createdAt: -1 }).limit(6).lean(),
      UserProgress.find({ userId }).populate('earnedBadgeId'),
      Mission.find({ isActive: true, isAssignedToAllKids: true })
        .populate('rewardBadgeId')
        .sort({ createdAt: -1 })
        .limit(30),
      SpaceContent.find({ isPublished: true }).sort({ createdAt: -1 }).limit(4),
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(10),
      LearningProgress.find({ userId }).sort({ completedAt: -1 }).limit(6).lean(),
      LearningProgress.find({ userId }).select('moduleId lessonId').lean(),
      LearningModule.find({ status: 'published' }).select('_id lessons'),
      SpaceUpdate.find({ status: 'published' }).select('_id title').sort({ publicationDate: -1 }).limit(1),
    ]);

    const earnedBadges = [...new Map(
      progressList.filter((item) => item.isCompleted && item.earnedBadgeId)
        .map((item) => [item.earnedBadgeId._id.toString(), item.earnedBadgeId])
    ).values()];
    const progressByMission = new Map(
      progressList.map((item) => [item.missionId.toString(), item])
    );
    const missionsWithProgress = missions.map((mission) => {
      const progress = progressByMission.get(mission._id.toString());
      return {
        ...mission.toObject(),
        completedSteps: progress?.completedSteps || 0,
        pointsAwarded: progress?.pointsAwarded || 0,
        isCompleted: Boolean(progress?.isCompleted),
        isStarted: Boolean(progress),
      };
    });
    const totalPublishedLessons = publishedModules.reduce(
      (total, module) => total + module.lessons.filter((lesson) => lesson.status === 'published').length,
      0
    );
    const publishedLessonIds = new Set(publishedModules.flatMap((module) =>
      module.lessons.filter((lesson) => lesson.status === 'published')
        .map((lesson) => `${module._id}:${lesson.id}`)
    ));
    const completedPublishedLessons = allLearningProgress.filter((item) =>
      publishedLessonIds.has(`${item.moduleId}:${item.lessonId}`)
    ).length;
    const activities = [
      ...logs.map((item) => ({
        type: 'experiment',
        title: item.activityTitle,
        detail: item.labName,
        status: item.status || 'completed',
        createdAt: item.createdAt,
      })),
      ...learningProgress.map((item) => ({
        type: 'lesson',
        title: 'Completed a learning lesson',
        detail: item.lessonId,
        status: 'completed',
        createdAt: item.completedAt,
      })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8);

    return res.json({
      profile: { name: req.user.name, avatar: req.user.avatar, ageGroup: req.user.ageGroup },
      stats: {
        totalExperiments: completedExperiments,
        completedExperiments,
        activeMissionsCount: missionsWithProgress.filter((item) => item.isStarted && !item.isCompleted).length,
        completedMissionsCount: progressList.filter((item) => item.isCompleted).length,
        earnedBadgesCount: earnedBadges.length,
        totalMissionPoints: progressList.reduce((total, item) => total + (item.pointsAwarded || 0), 0),
      },
      learningProgress: {
        completedLessons: completedPublishedLessons,
        totalPublishedLessons,
        recent: learningProgress,
      },
      earnedBadges,
      missions: missionsWithProgress,
      latestDiscoveries,
      latestLearningUpdate: updates[0] || null,
      recentActivities: activities,
      notifications,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load Kid Dashboard.' });
  }
});

// Admin-published knowledge-centre content only.
router.get('/content', async (req, res) => {
  try {
    const query = { isPublished: true };
    if (req.query.category) query.category = String(req.query.category);
    const items = await SpaceContent.find(query).select('-createdBy').sort({ createdAt: -1 });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load space discoveries.' });
  }
});

// Only published modules, published lessons and published updates are exposed to Kids.
router.get('/learning/modules', async (req, res) => {
  try {
    const [modules, records] = await Promise.all([
      LearningModule.find({ status: 'published' }).sort({ updatedAt: -1, createdAt: -1 }),
      LearningProgress.find({ userId: req.user._id }).select('moduleId lessonId'),
    ]);
    const progressIds = new Set(records.map((record) => `${record.moduleId}:${record.lessonId}`));
    const items = modules.map((module) => publicLearningModule(module, progressIds));
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load published learning modules.' });
  }
});

router.get('/learning/updates', async (_req, res) => {
  try {
    const items = await SpaceUpdate.find({ status: 'published' })
      .sort({ publicationDate: -1, createdAt: -1 });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load published space updates.' });
  }
});

router.get('/learning/progress', async (req, res) => {
  try {
    const items = await LearningProgress.find({ userId: req.user._id }).sort({ completedAt: -1 });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load learning progress.' });
  }
});

router.post('/learning/modules/:moduleId/lessons/:lessonId/complete', async (req, res) => {
  const { moduleId, lessonId } = req.params;
  if (!validObjectId(moduleId)) return res.status(400).json({ message: 'Invalid learning module ID.' });
  if (!lessonId || lessonId.length > 80) return res.status(400).json({ message: 'Invalid lesson ID.' });
  try {
    const module = await LearningModule.findOne({ _id: moduleId, status: 'published' }).select('_id lessons');
    const lesson = module?.lessons.find((item) => item.id === lessonId && item.status === 'published');
    if (!module || !lesson) return res.status(404).json({ message: 'Published lesson not found.' });
    const existing = await LearningProgress.findOne({ userId: req.user._id, moduleId: module._id, lessonId });
    if (existing) return res.json({ item: existing, alreadyCompleted: true });
    const item = await LearningProgress.findOneAndUpdate(
      { userId: req.user._id, moduleId: module._id, lessonId },
      { $setOnInsert: { completedAt: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return res.status(201).json({ item, alreadyCompleted: false });
  } catch (error) {
    if (error?.code === 11000) {
      const item = await LearningProgress.findOne({ userId: req.user._id, moduleId, lessonId });
      return res.json({ item, alreadyCompleted: true });
    }
    return res.status(500).json({ message: 'Failed to save lesson completion.' });
  }
});

// Kids see published definitions only; attempts remain separate immutable-by-default records.
router.get('/experiment-definitions', async (_req, res) => {
  try {
    const items = await ExperimentDefinition.find({ status: 'published' })
      .select('-createdBy')
      .sort({ featured: -1, popularScore: -1, createdAt: -1 });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load published experiments.' });
  }
});

router.get('/experiments', async (req, res) => {
  try {
    const items = await ExperimentLog.find({ userId: req.user._id })
      .populate('definitionId', 'title categoryId workspaceType status')
      .sort({ createdAt: -1 })
      .limit(100);
    return res.json({ items: items.map((item) => ({ ...item.toObject(), status: item.status || 'completed' })) });
  } catch {
    return res.status(500).json({ message: 'Failed to load your experiments.' });
  }
});

router.post('/experiments', async (req, res) => {
  const labName = String(req.body?.labName || '');
  const activityTitle = String(req.body?.activityTitle || '').trim();
  const summary = String(req.body?.summary || '').trim();
  const status = req.body?.status || 'completed';
  const metrics = req.body?.metrics && typeof req.body.metrics === 'object' && !Array.isArray(req.body.metrics)
    ? req.body.metrics
    : {};
  if (!LAB_NAMES.has(labName)) return res.status(400).json({ message: 'Choose a valid lab.' });
  if (!activityTitle || activityTitle.length > 120) return res.status(400).json({ message: 'Activity title is required and must be at most 120 characters.' });
  if (summary.length > 500) return res.status(400).json({ message: 'Summary must be at most 500 characters.' });
  if (!['started', 'completed', 'saved'].includes(status)) return res.status(400).json({ message: 'Invalid experiment status.' });
  if (Object.keys(metrics).length > 30) return res.status(400).json({ message: 'Too many experiment metrics.' });
  if (status === 'completed' && (!req.body?.definitionId && (labName !== 'Rocket Builder' || !metrics.config || typeof metrics.outcome !== 'string' || !metrics.outcome.trim() || metrics.outcome === 'Launch aborted'))) {
    return res.status(400).json({ message: 'Completed experiments must come from a published experiment attempt or a completed rocket launch.' });
  }
  try {
    let definitionId = null;
    if (req.body?.definitionId) {
      if (!validObjectId(req.body.definitionId)) return res.status(400).json({ message: 'Invalid experiment definition ID.' });
      const definition = await ExperimentDefinition.findOne({ _id: req.body.definitionId, status: 'published' }).select('_id title');
      if (!definition) return res.status(404).json({ message: 'Published experiment definition not found.' });
      definitionId = definition._id;
    }
    if (definitionId && status === 'completed') {
      return res.status(400).json({ message: 'Start the published experiment before completing it.' });
    }
    if (definitionId && status === 'started') {
      const existingAttempt = await ExperimentLog.findOne({ userId: req.user._id, definitionId, status: 'started' })
        .sort({ createdAt: -1 });
      if (existingAttempt) return res.json({ item: existingAttempt, alreadyStarted: true });
    }
    const item = await ExperimentLog.create({
      userId: req.user._id,
      definitionId,
      labName,
      activityTitle,
      summary,
      status,
      metrics,
    });
    return res.status(201).json({ item });
  } catch (error) {
    if (error?.name === 'ValidationError') return res.status(400).json({ message: error.message });
    return res.status(500).json({ message: 'Failed to save experiment.' });
  }
});

router.patch('/experiments/:id', async (req, res) => {
  if (!validObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid experiment attempt ID.' });
  const status = req.body?.status;
  if (!['completed', 'saved'].includes(status)) return res.status(400).json({ message: 'Status must be completed or saved.' });
  if (status === 'completed' && (typeof req.body?.summary !== 'string' || !req.body.summary.trim())) {
    return res.status(400).json({ message: 'A simulation result summary is required to complete an experiment.' });
  }
  const updates = { status };
  if (req.body?.summary !== undefined) {
    if (typeof req.body.summary !== 'string' || req.body.summary.length > 500) {
      return res.status(400).json({ message: 'Summary must be a string of at most 500 characters.' });
    }
    updates.summary = req.body.summary;
  }
  if (req.body?.metrics !== undefined) {
    if (!req.body.metrics || typeof req.body.metrics !== 'object' || Array.isArray(req.body.metrics) || Object.keys(req.body.metrics).length > 30) {
      return res.status(400).json({ message: 'Metrics must be an object with at most 30 entries.' });
    }
    updates.metrics = req.body.metrics;
  }
  if (req.body?.activityTitle !== undefined) {
    const activityTitle = String(req.body.activityTitle).trim();
    if (!activityTitle || activityTitle.length > 120) return res.status(400).json({ message: 'Activity title is required and must be at most 120 characters.' });
    updates.activityTitle = activityTitle;
  }
  try {
    const item = await ExperimentLog.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, ...(status === 'completed' ? { status: 'started' } : {}) },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Experiment attempt not found.' });
    return res.json({ item });
  } catch {
    return res.status(500).json({ message: 'Failed to update experiment attempt.' });
  }
});

router.delete('/experiments/:id', async (req, res) => {
  if (!validObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid saved experiment ID.' });
  try {
    const item = await ExperimentLog.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
      labName: 'Rocket Builder',
      status: 'saved',
    });
    if (!item) return res.status(404).json({ message: 'Saved rocket configuration not found.' });
    return res.json({ message: 'Saved rocket configuration removed.' });
  } catch {
    return res.status(500).json({ message: 'Could not remove saved rocket configuration.' });
  }
});

router.post('/experiments/:id/observations', async (req, res) => {
  if (!validObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid experiment attempt ID.' });
  const note = String(req.body?.note || '').trim();
  const whatChanged = String(req.body?.whatChanged || '').trim();
  const whatHappened = String(req.body?.whatHappened || '').trim();
  if (!note || note.length > 1000) return res.status(400).json({ message: 'Observation must be 1–1000 characters.' });
  if (whatChanged.length > 500 || whatHappened.length > 500) return res.status(400).json({ message: 'Observation details must be at most 500 characters.' });
  try {
    const item = await ExperimentLog.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $push: { observations: { note, whatChanged, whatHappened } } },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Experiment attempt not found.' });
    return res.status(201).json({ item });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Could not save observation.' });
  }
});

router.delete('/experiments/:id/observations/:observationId', async (req, res) => {
  if (!validObjectId(req.params.id) || !validObjectId(req.params.observationId)) {
    return res.status(400).json({ message: 'Invalid experiment or observation ID.' });
  }
  try {
    const item = await ExperimentLog.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, 'observations._id': req.params.observationId },
      { $pull: { observations: { _id: req.params.observationId } } },
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Observation not found.' });
    return res.json({ item });
  } catch {
    return res.status(500).json({ message: 'Could not remove observation.' });
  }
});

router.get('/missions', async (req, res) => {
  try {
    const [missions, progressList] = await Promise.all([
      Mission.find({ isActive: true, isAssignedToAllKids: true }).populate('rewardBadgeId').sort({ createdAt: -1 }),
      UserProgress.find({ userId: req.user._id }),
    ]);
    const progressByMission = new Map(progressList.map((item) => [item.missionId.toString(), item]));
    const items = missions.map((mission) => {
      const progress = progressByMission.get(mission._id.toString());
      return {
        ...mission.toObject(),
        completedSteps: progress?.completedSteps || 0,
        pointsAwarded: progress?.pointsAwarded || 0,
        isCompleted: Boolean(progress?.isCompleted),
        isStarted: Boolean(progress),
      };
    });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load missions.' });
  }
});

router.post('/missions/:id/start', async (req, res) => {
  if (!validObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid mission ID.' });
  try {
    const mission = await Mission.findOne({ _id: req.params.id, isActive: true, isAssignedToAllKids: true });
    if (!mission) return res.status(404).json({ message: 'Mission not found.' });
    let progress;
    try {
      progress = await UserProgress.findOneAndUpdate(
        {
          userId: req.user._id,
          missionId: mission._id,
          isCompleted: { $ne: true },
        },
        { $setOnInsert: { completedSteps: 0, isCompleted: false } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    } catch (error) {
      if (error?.code !== 11000) throw error;
      progress = await UserProgress.findOne({ userId: req.user._id, missionId: mission._id });
    }
    return res.json({ progress });
  } catch {
    return res.status(500).json({ message: 'Failed to start mission.' });
  }
});

router.post('/missions/:id/progress', async (req, res) => {
  if (!validObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid mission ID.' });
  try {
    const mission = await Mission.findOne({ _id: req.params.id, isActive: true, isAssignedToAllKids: true });
    if (!mission) return res.status(404).json({ message: 'Mission not found.' });
    let progress = await UserProgress.findOne({ userId: req.user._id, missionId: mission._id });
    if (progress?.isCompleted) return res.json({ progress, alreadyCompleted: true });
    const usedActivityIds = progress?.completedActivityIds || [];
    const evidence = mission.labName === 'Space Knowledge Centre'
      ? await LearningProgress.findOne({ userId: req.user._id, _id: { $nin: usedActivityIds } }).sort({ completedAt: 1 })
      : await ExperimentLog.findOne({
          userId: req.user._id,
          labName: mission.labName,
          status: { $in: ['completed', null] },
          _id: { $nin: usedActivityIds },
        }).sort({ createdAt: 1 });
    if (!evidence) {
      return res.status(409).json({ message: 'Complete a new lesson or experiment in this mission’s lab before advancing progress.' });
    }
    const nextSteps = Math.min(mission.totalSteps, (progress?.completedSteps || 0) + 1);
    const isCompleted = nextSteps >= mission.totalSteps;
    let earnedBadgeId = null;
    if (isCompleted && mission.rewardBadgeId) {
      const alreadyEarned = await UserProgress.exists({
        userId: req.user._id,
        missionId: { $ne: mission._id },
        isCompleted: true,
        earnedBadgeId: mission.rewardBadgeId,
      });
      if (!alreadyEarned) earnedBadgeId = mission.rewardBadgeId;
    }
    const saveProgress = (badgeId) => UserProgress.findOneAndUpdate(
      { userId: req.user._id, missionId: mission._id },
      {
        $set: {
          completedSteps: nextSteps,
          completedActivityIds: [...usedActivityIds.map((id) => id.toString()), evidence._id.toString()],
          isCompleted,
          completedAt: isCompleted ? new Date() : null,
          pointsAwarded: isCompleted ? mission.pointsReward || 0 : 0,
          earnedBadgeId: badgeId,
        },
      },
      { upsert: true, new: true, runValidators: true }
    ).populate('earnedBadgeId');
    try {
      progress = await saveProgress(earnedBadgeId);
    } catch (error) {
      if (error?.code !== 11000) throw error;
      const badgeAlreadyAwardedElsewhere = earnedBadgeId && await UserProgress.exists({
        userId: req.user._id,
        missionId: { $ne: mission._id },
        isCompleted: true,
        earnedBadgeId,
      });
      try {
        progress = await saveProgress(badgeAlreadyAwardedElsewhere ? null : earnedBadgeId);
      } catch (retryError) {
        if (retryError?.code !== 11000) throw retryError;
        progress = await UserProgress.findOne({ userId: req.user._id, missionId: mission._id }).populate('earnedBadgeId');
      }
    }
    return res.json({ progress });
  } catch {
    return res.status(500).json({ message: 'Failed to update mission progress.' });
  }
});

router.get('/badges', async (req, res) => {
  try {
    const [allBadges, progressList] = await Promise.all([
      Badge.find().sort({ createdAt: -1 }),
      UserProgress.find({ userId: req.user._id, isCompleted: true, earnedBadgeId: { $ne: null } }).select('earnedBadgeId'),
    ]);
    const earnedIds = new Set(progressList.map((item) => item.earnedBadgeId.toString()));
    const items = allBadges.map((badge) => ({ ...badge.toObject(), earned: earnedIds.has(badge._id.toString()) }));
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load badges.' });
  }
});

router.get('/feedback', async (req, res) => {
  try {
    const items = await Feedback.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load your feedback.' });
  }
});

router.post('/feedback', async (req, res) => {
  const category = String(req.body?.category || '');
  const title = String(req.body?.title || '').trim();
  const message = String(req.body?.message || '').trim();
  const rating = Number(req.body?.satisfactionRating ?? 5);
  if (!FEEDBACK_CATEGORIES.has(category)) return res.status(400).json({ message: 'Choose a valid feedback category.' });
  if (title.length < 2 || title.length > 120) return res.status(400).json({ message: 'Feedback title must be 2–120 characters.' });
  if (!message || message.length > 1500) return res.status(400).json({ message: 'Feedback message is required and must be at most 1500 characters.' });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5.' });
  try {
    const item = await Feedback.create({ userId: req.user._id, category, title, message, satisfactionRating: rating, status: 'pending' });
    return res.status(201).json({ item });
  } catch (error) {
    if (error?.name === 'ValidationError') return res.status(400).json({ message: error.message });
    return res.status(500).json({ message: 'Failed to submit feedback.' });
  }
});

module.exports = router;
