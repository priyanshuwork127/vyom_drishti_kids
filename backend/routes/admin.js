const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const mongoose = require('mongoose');
const User = require('../models/User');
const SpaceContent = require('../models/SpaceContent');
const Feedback = require('../models/Feedback');
const ExperimentLog = require('../models/ExperimentLog');
const Mission = require('../models/Mission');
const Badge = require('../models/Badge');
const UserProgress = require('../models/UserProgress');
const Notification = require('../models/Notification');
const { requireAuth, requireRole } = require('../middleware/auth');
const catalogRoutes = require('./adminCatalog');
const { learningRouter, experimentRouter } = require('./adminLearning');

const router = express.Router();

router.use(requireAuth, requireRole('admin'));
router.use('/catalog', catalogRoutes);
router.use('/learning', learningRouter);
router.use('/experiment-definitions', experimentRouter);

// Secure file upload configuration
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `space-${unique}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WebP, and GIF images are allowed (max 3 MB).'));
    }
  },
});

router.post('/upload', (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'Image upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided.' });
    }
    return res.status(201).json({
      url: `/uploads/${req.file.filename}`,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
  });
});

// A. Overview & Analytics (100% real database aggregations)
router.get('/analytics', async (req, res) => {
  try {
    const period = ['daily', 'weekly', 'monthly'].includes(req.query.period)
      ? req.query.period
      : 'daily';

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalKids,
      newRegistrations7d,
      activeUsers,
      inactiveUsers,
      totalExperiments,
      totalFeedback,
      publishedResources,
      totalMissions,
      completedMissions,
      experimentsByLab,
      popularActivities,
      feedbackCategories,
      satisfactionStats,
      requestedFeatures,
      registrationsRaw,
      recentActivity,
    ] = await Promise.all([
      User.countDocuments({ role: 'kid' }),
      User.countDocuments({ role: 'kid', createdAt: { $gte: sevenDaysAgo } }),
      User.countDocuments({ role: 'kid', isActive: true, lastActiveAt: { $gte: thirtyDaysAgo } }),
      User.countDocuments({
        role: 'kid',
        $or: [{ isActive: false }, { lastActiveAt: { $lt: thirtyDaysAgo } }],
      }),
      ExperimentLog.countDocuments(),
      Feedback.countDocuments(),
      SpaceContent.countDocuments({ isPublished: true }),
      Mission.countDocuments(),
      UserProgress.countDocuments({ isCompleted: true }),
      ExperimentLog.aggregate([
        { $group: { _id: '$labName', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ExperimentLog.aggregate([
        { $group: { _id: '$activityTitle', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Feedback.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, avgRating: { $avg: '$satisfactionRating' } } },
        { $sort: { count: -1 } },
      ]),
      Feedback.aggregate([
        { $group: { _id: '$satisfactionRating', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Feedback.aggregate([
        {
          $match: {
            category: {
              $in: ['New planet or space topic', 'New experiment', 'New game or activity'],
            },
          },
        },
        { $group: { _id: '$title', count: { $sum: 1 }, category: { $first: '$category' } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      User.aggregate([
        { $match: { role: 'kid' } },
        {
          $group: {
            _id: period === 'daily'
              ? { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
              : {
                  $dateToString: {
                    format: period === 'monthly' ? '%Y-%m' : '%Y-%m-%d',
                    date: {
                      $dateTrunc: {
                        date: '$createdAt',
                        unit: period === 'monthly' ? 'month' : 'week',
                        ...(period === 'weekly' ? { startOfWeek: 'monday' } : {}),
                      },
                    },
                  },
                },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
      ]),
      ExperimentLog.find()
        .populate('userId', 'name')
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    const mostPopularLab = experimentsByLab[0]?._id || 'No experiments yet';

    return res.json({
      overview: {
        totalKids,
        newRegistrations: newRegistrations7d,
        activeUsers,
        totalExperiments,
        totalFeedback,
        publishedResources,
        totalMissions,
        completedMissions,
        mostPopularLab,
      },
      charts: {
        registrationsOverTime: registrationsRaw.map((r) => ({ label: r._id, count: r.count })),
        activeVsInactive: { active: activeUsers, inactive: inactiveUsers },
        experimentsPerLab: experimentsByLab.map((r) => ({ lab: r._id, count: r.count })),
        popularActivities: popularActivities.map((r) => ({ activity: r._id, count: r.count })),
        feedbackCategories: feedbackCategories.map((r) => ({
          category: r._id,
          count: r.count,
          avgRating: Number((r.avgRating || 0).toFixed(2)),
        })),
        satisfactionDistribution: satisfactionStats.map((r) => ({
          rating: r._id,
          count: r.count,
        })),
        mostRequestedFeatures: requestedFeatures.map((r) => ({
          title: r._id,
          category: r.category,
          count: r.count,
        })),
      },
      recentActivity: recentActivity.map((item) => ({
        id: item._id,
        user: item.userId?.name || 'Explorer',
        labName: item.labName,
        activityTitle: item.activityTitle,
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load analytics.', error: error.message });
  }
});

// B. User Management
router.get('/users', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const status = req.query.status;

    const query = { role: 'kid' };
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { email: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('name email avatar ageGroup isActive createdAt lastActiveAt')
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json({ users });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch users.', error: error.message });
  }
});

router.get('/users/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid user ID.' });
  }
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'kid' }).select(
      'name email avatar ageGroup isActive createdAt lastActiveAt'
    );
    if (!user) {
      return res.status(404).json({ message: 'Kid profile not found.' });
    }

    const [experiments, progress] = await Promise.all([
      ExperimentLog.find({ userId: user._id }).sort({ createdAt: -1 }).limit(30),
      UserProgress.find({ userId: user._id })
        .populate('missionId', 'title labName totalSteps')
        .populate('earnedBadgeId', 'title iconType theme'),
    ]);

    return res.json({ user, experiments, progress });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user details.', error: error.message });
  }
});

router.patch('/users/:id/status', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid user ID.' });
  }
  if (typeof req.body?.isActive !== 'boolean') {
    return res.status(400).json({ message: 'isActive must be a boolean.' });
  }
  try {
    const isActive = req.body.isActive;
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'kid' },
      { isActive },
      { returnDocument: 'after' }
    ).select('name email avatar ageGroup isActive createdAt lastActiveAt');

    if (!user) {
      return res.status(404).json({ message: 'Kid account not found.' });
    }
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update user status.', error: error.message });
  }
});

// C. Space Knowledge Centre CRUD + Publishing
router.get('/content', async (_req, res) => {
  try {
    const items = await SpaceContent.find()
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });
    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load space content.', error: error.message });
  }
});

router.post('/content', async (req, res) => {
  try {
    const item = await SpaceContent.create({
      title: req.body?.title,
      description: req.body?.description,
      category: req.body?.category,
      difficultyLevel: req.body?.difficultyLevel || 'Explorer (9-11)',
      imageUrl: req.body?.imageUrl || '',
      imageMeta: req.body?.imageMeta || {},
      factHighlight: req.body?.factHighlight || '',
      quizQuestion: req.body?.quizQuestion || '',
      quizOptions: Array.isArray(req.body?.quizOptions) ? req.body.quizOptions : [],
      quizAnswerIndex: Number(req.body?.quizAnswerIndex || 0),
      isPublished: Boolean(req.body?.isPublished),
      createdBy: req.user._id,
    });
    return res.status(201).json({ item });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to create space content.' });
  }
});

router.put('/content/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid content ID.' });
  }
  try {
    const item = await SpaceContent.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body?.title,
        description: req.body?.description,
        category: req.body?.category,
        difficultyLevel: req.body?.difficultyLevel,
        imageUrl: req.body?.imageUrl,
        imageMeta: req.body?.imageMeta,
        factHighlight: req.body?.factHighlight,
        quizQuestion: req.body?.quizQuestion,
        quizOptions: Array.isArray(req.body?.quizOptions) ? req.body.quizOptions : [],
        quizAnswerIndex: Number(req.body?.quizAnswerIndex || 0),
        isPublished: Boolean(req.body?.isPublished),
      },
      { returnDocument: 'after', runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Content item not found.' });
    return res.json({ item });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update content.' });
  }
});

router.patch('/content/:id/publish', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid content ID.' });
  }
  if (typeof req.body?.isPublished !== 'boolean') {
    return res.status(400).json({ message: 'isPublished must be a boolean.' });
  }
  try {
    const item = await SpaceContent.findByIdAndUpdate(
      req.params.id,
      { isPublished: Boolean(req.body?.isPublished) },
      { returnDocument: 'after' }
    );
    if (!item) return res.status(404).json({ message: 'Content item not found.' });
    return res.json({ item });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update publish status.', error: error.message });
  }
});

router.delete('/content/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid content ID.' });
  }
  try {
    const deleted = await SpaceContent.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Content item not found.' });
    return res.json({ message: 'Content deleted.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete content.', error: error.message });
  }
});

// D. Feedback & Suggestions Centre ("What Kids Want")
router.get('/feedback', async (req, res) => {
  try {
    const query = {};
    if (req.query.category) query.category = req.query.category;
    if (req.query.status) query.status = req.query.status;
    if (req.query.search) {
      const s = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { title: { $regex: s, $options: 'i' } },
        { message: { $regex: s, $options: 'i' } },
      ];
    }

    const items = await Feedback.find(query)
      .populate('userId', 'name avatar')
      .populate('respondedBy', 'name')
      .sort({ createdAt: -1 });

    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load feedback.', error: error.message });
  }
});

router.patch('/feedback/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid feedback ID.' });
  }
  try {
    const updates = {};
    if (req.body?.status) updates.status = req.body.status;
    if (typeof req.body?.internalNotes === 'string') {
      updates.internalNotes = req.body.internalNotes;
    }
    if (typeof req.body?.adminResponse === 'string') {
      updates.adminResponse = req.body.adminResponse;
      updates.respondedBy = req.user._id;
      updates.respondedAt = new Date();
    }

    const feedback = await Feedback.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    }).populate('userId', 'name avatar');

    if (!feedback) return res.status(404).json({ message: 'Feedback not found.' });

    if (updates.adminResponse && feedback.userId?._id) {
      await Notification.create({
        userId: feedback.userId._id,
        title: `Reply to your idea: ${feedback.title}`,
        message: updates.adminResponse,
        type: 'feedback_reply',
      });
    }

    return res.json({ item: feedback });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update feedback.' });
  }
});

router.delete('/feedback/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid feedback ID.' });
  }
  try {
    const item = await Feedback.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Feedback not found.' });
    return res.json({ message: 'Feedback deleted.' });
  } catch {
    return res.status(500).json({ message: 'Failed to delete feedback.' });
  }
});

// E. Experiment & Activity Monitoring
router.get('/experiments', async (_req, res) => {
  try {
    const [recentLogs, labSummary, activityCounts] = await Promise.all([
      ExperimentLog.find()
        .populate('userId', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(50),
      ExperimentLog.aggregate([
        { $group: { _id: '$labName', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ExperimentLog.aggregate([
        { $group: { _id: '$activityTitle', labName: { $first: '$labName' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return res.json({ recentLogs, labSummary, activityCounts });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load experiment monitoring.', error: error.message });
  }
});

// F. Mission & Badge Management
router.get('/missions', async (_req, res) => {
  try {
    const [missions, progressStats] = await Promise.all([
      Mission.find().populate('rewardBadgeId', 'title iconType theme').sort({ createdAt: -1 }),
      UserProgress.aggregate([
        {
          $group: {
            _id: '$missionId',
            startedCount: { $sum: 1 },
            completedCount: { $sum: { $cond: ['$isCompleted', 1, 0] } },
          },
        },
      ]),
    ]);
    return res.json({ missions, progressStats });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load missions.', error: error.message });
  }
});

router.post('/missions', async (req, res) => {
  try {
    const title = String(req.body?.title || '').trim();
    const pointsReward = Number(req.body?.pointsReward ?? 0);
    if (!Number.isInteger(pointsReward) || pointsReward < 0 || pointsReward > 10000) {
      return res.status(400).json({ message: 'Mission reward points must be a whole number from 0 to 10000.' });
    }
    const duplicate = await Mission.findOne({ title: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    if (duplicate) return res.status(409).json({ message: 'A mission with this title already exists.' });
    const mission = await Mission.create({
      title,
      description: req.body?.description,
      labName: req.body?.labName,
      difficultyLevel: req.body?.difficultyLevel || 'Easy',
      totalSteps: Number(req.body?.totalSteps || 3),
      pointsReward,
      rewardBadgeId: req.body?.rewardBadgeId || null,
      isAssignedToAllKids: req.body?.isAssignedToAllKids !== false,
      isActive: req.body?.isActive !== false,
      createdBy: req.user._id,
    });
    return res.status(201).json({ mission });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to create mission.' });
  }
});

router.put('/missions/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid mission ID.' });
  }
  try {
    const title = String(req.body?.title || '').trim();
    const pointsReward = Number(req.body?.pointsReward ?? 0);
    if (!Number.isInteger(pointsReward) || pointsReward < 0 || pointsReward > 10000) {
      return res.status(400).json({ message: 'Mission reward points must be a whole number from 0 to 10000.' });
    }
    const duplicate = await Mission.findOne({
      _id: { $ne: req.params.id },
      title: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
    if (duplicate) return res.status(409).json({ message: 'A mission with this title already exists.' });
    const mission = await Mission.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description: req.body?.description,
        labName: req.body?.labName,
        difficultyLevel: req.body?.difficultyLevel,
        totalSteps: Number(req.body?.totalSteps || 3),
        pointsReward,
        rewardBadgeId: req.body?.rewardBadgeId || null,
        isAssignedToAllKids: req.body?.isAssignedToAllKids !== false,
        isActive: req.body?.isActive !== false,
      },
      { returnDocument: 'after', runValidators: true }
    );
    if (!mission) return res.status(404).json({ message: 'Mission not found.' });
    return res.json({ mission });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update mission.' });
  }
});

router.delete('/missions/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid mission ID.' });
  }
  try {
    const mission = await Mission.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { returnDocument: 'after', runValidators: true }
    );
    if (!mission) return res.status(404).json({ message: 'Mission not found.' });
    return res.json({ message: 'Mission archived; progress records were preserved.', mission });
  } catch {
    return res.status(500).json({ message: 'Failed to archive mission.' });
  }
});

router.get('/badges', async (_req, res) => {
  try {
    const [badges, distribution] = await Promise.all([
      Badge.find().sort({ createdAt: -1 }),
      UserProgress.aggregate([
        { $match: { earnedBadgeId: { $ne: null } } },
        { $group: { _id: '$earnedBadgeId', count: { $sum: 1 } } },
      ]),
    ]);
    return res.json({ badges, distribution });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load badges.', error: error.message });
  }
});

router.post('/badges', async (req, res) => {
  try {
    const title = String(req.body?.title || '').trim();
    const duplicate = await Badge.findOne({ title: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    if (duplicate) return res.status(409).json({ message: 'A badge with this title already exists.' });
    const badge = await Badge.create({
      title,
      subtitle: req.body?.subtitle,
      iconType: req.body?.iconType || 'star',
      theme: req.body?.theme || 'amber',
      createdBy: req.user._id,
    });
    return res.status(201).json({ badge });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to create badge.' });
  }
});

router.put('/badges/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid badge ID.' });
  }
  try {
    const title = String(req.body?.title || '').trim();
    const duplicate = await Badge.findOne({
      _id: { $ne: req.params.id },
      title: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
    if (duplicate) return res.status(409).json({ message: 'A badge with this title already exists.' });
    const badge = await Badge.findByIdAndUpdate(
      req.params.id,
      {
        title,
        subtitle: req.body?.subtitle,
        iconType: req.body?.iconType,
        theme: req.body?.theme,
      },
      { returnDocument: 'after', runValidators: true }
    );
    if (!badge) return res.status(404).json({ message: 'Badge not found.' });
    return res.json({ badge });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update badge.' });
  }
});

router.delete('/badges/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid badge ID.' });
  }
  try {
    const badge = await Badge.findById(req.params.id);
    if (!badge) return res.status(404).json({ message: 'Badge not found.' });
    const [missionUse, progressUse] = await Promise.all([
      Mission.exists({ rewardBadgeId: badge._id }),
      UserProgress.exists({ earnedBadgeId: badge._id }),
    ]);
    if (missionUse || progressUse) {
      return res.status(409).json({ message: 'This badge is in use and cannot be deleted. Edit it or remove its references first.' });
    }
    await badge.deleteOne();
    return res.json({ message: 'Badge deleted.' });
  } catch {
    return res.status(500).json({ message: 'Failed to delete badge.' });
  }
});

module.exports = router;

