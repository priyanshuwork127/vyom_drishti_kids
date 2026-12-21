const crypto = require('node:crypto');
const express = require('express');
const mongoose = require('mongoose');
const SpaceUpdate = require('../models/SpaceUpdate');
const LearningModule = require('../models/LearningModule');
const ExperimentDefinition = require('../models/ExperimentDefinition');

const learningRouter = express.Router();
const experimentRouter = express.Router();
const UPDATE_CATEGORIES = new Set([
  'Space Discoveries',
  'Exoplanets',
  'Missions',
  'Satellites',
  'Telescopes',
  'Astronauts',
  'Universe Facts',
]);
const MODULE_CATEGORIES = new Set([
  'Planet School',
  'Satellite School',
  'Rocket School',
  'Universe Explorer',
]);
const STATUSES = new Set(['draft', 'published']);

function requireObjectId(id, res, label) {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: `Invalid ${label} ID.` });
    return false;
  }
  return true;
}

function validateSpaceUpdate(body) {
  const value = {
    title: String(body.title || '').trim(),
    shortDescription: String(body.shortDescription || '').trim(),
    coverImage: String(body.coverImage || ''),
    coverTheme: String(body.coverTheme || 'cyan').trim(),
    category: String(body.category || ''),
    author: String(body.author || 'Vyom Drishti Admin').trim(),
    publicationDate: String(body.publicationDate || '').trim(),
    tags: Array.isArray(body.tags) ? body.tags.map((tag) => String(tag).trim()).filter(Boolean) : [],
    status: body.status || 'draft',
    blocks: Array.isArray(body.blocks) ? body.blocks : [],
    importantFacts: Array.isArray(body.importantFacts)
      ? body.importantFacts.map((fact) => String(fact).trim()).filter(Boolean)
      : [],
    relatedIds: Array.isArray(body.relatedIds)
      ? body.relatedIds.map((id) => String(id).trim()).filter(Boolean)
      : [],
  };
  if (value.title.length < 3 || value.title.length > 160) throw new Error('Title must be 3–160 characters.');
  if (!value.shortDescription || value.shortDescription.length > 600) throw new Error('A short description of at most 600 characters is required.');
  if (!UPDATE_CATEGORIES.has(value.category)) throw new Error('Choose a valid space update category.');
  const parsedDate = new Date(`${value.publicationDate}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.publicationDate) ||
    Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== value.publicationDate) {
    throw new Error('Publication date must be a real date in YYYY-MM-DD format.');
  }
  if (!STATUSES.has(value.status)) throw new Error('Status must be draft or published.');
  if (!value.blocks.length || value.blocks.some((block) =>
    !block || typeof block.heading !== 'string' || !Array.isArray(block.paragraphs)
  )) throw new Error('Add at least one valid article section.');
  return value;
}

function validateLearningModule(body, { creating = false } = {}) {
  const value = {
    title: String(body.title || '').trim(),
    category: String(body.category || ''),
    description: String(body.description || '').trim(),
    coverTheme: String(body.coverTheme || 'amber').trim(),
    coverImage: String(body.coverImage || ''),
    difficultyLevel: body.difficultyLevel || 'Beginner (6-8)',
    estimatedDuration: String(body.estimatedDuration || '15 mins').trim(),
    learningObjectives: Array.isArray(body.learningObjectives)
      ? body.learningObjectives.map((objective) => String(objective).trim()).filter(Boolean)
      : [],
    status: body.status || 'draft',
  };
  if (value.title.length < 3 || value.title.length > 160) throw new Error('Module title must be 3–160 characters.');
  if (!value.description || value.description.length > 3000) throw new Error('A module description of at most 3000 characters is required.');
  if (!MODULE_CATEGORIES.has(value.category)) throw new Error('Choose a valid learning category.');
  if (!STATUSES.has(value.status)) throw new Error('Status must be draft or published.');
  if (body.lessons !== undefined) {
    if (!Array.isArray(body.lessons)) throw new Error('Lessons must be an array.');
    value.lessons = body.lessons;
  } else if (creating) {
    value.lessons = [];
  }
  return value;
}

function normalizeLesson(body, id, order) {
  const title = String(body.title || '').trim();
  const introduction = String(body.introduction || '').trim();
  if (title.length < 3 || title.length > 160) throw new Error('Lesson title must be 3–160 characters.');
  if (!introduction || introduction.length > 3000) throw new Error('Lesson introduction is required and must be at most 3000 characters.');
  if (!STATUSES.has(body.status || 'draft')) throw new Error('Lesson status must be draft or published.');
  const sections = Array.isArray(body.sections) ? body.sections : [];
  if (!sections.length || sections.some((section) =>
    !section || typeof section.heading !== 'string' || !Array.isArray(section.paragraphs)
  )) throw new Error('Add at least one valid lesson section.');
  return {
    id,
    order,
    title,
    introduction,
    durationMinutes: Number(body.durationMinutes) || 6,
    status: body.status || 'draft',
    sections,
    imageUrl: String(body.imageUrl || ''),
    videoUrl: String(body.videoUrl || '').trim(),
    importantFacts: Array.isArray(body.importantFacts) ? body.importantFacts : [],
    scientificTerms: Array.isArray(body.scientificTerms) ? body.scientificTerms : [],
    learningObjectives: Array.isArray(body.learningObjectives) ? body.learningObjectives : [],
  };
}

const EXPERIMENT_CATEGORIES = new Set([
  'planet-experiments',
  'satellite-experiments',
  'rocket-experiments',
  'solar-system-experiments',
]);
const WORKSPACES = new Set([
  'planet-gravity',
  'planet-orbit',
  'planet-build',
  'satellite-altitude',
  'satellite-design',
  'rocket-launch',
  'rocket-stages',
  'solar-system',
]);

function validateExperiment(body) {
  const value = {
    title: String(body.title || '').trim(),
    categoryId: String(body.categoryId || ''),
    workspaceType: String(body.workspaceType || ''),
    shortDescription: String(body.shortDescription || '').trim(),
    objective: String(body.objective || '').trim(),
    instructions: Array.isArray(body.instructions)
      ? body.instructions.map((step) => String(step).trim()).filter(Boolean)
      : [],
    difficulty: body.difficulty || 'Beginner',
    estimatedDuration: String(body.estimatedDuration || '8 min').trim(),
    featured: Boolean(body.featured),
    status: body.status || 'draft',
    coverImageUrl: String(body.coverImageUrl || ''),
  };
  if (value.title.length < 3 || value.title.length > 160) throw new Error('Experiment title must be 3–160 characters.');
  if (!EXPERIMENT_CATEGORIES.has(value.categoryId)) throw new Error('Choose a valid experiment category.');
  if (!WORKSPACES.has(value.workspaceType)) throw new Error('Choose a valid simulation workspace.');
  if (!value.shortDescription || value.shortDescription.length > 600) throw new Error('A short description of at most 600 characters is required.');
  if (!value.objective || value.objective.length > 1200) throw new Error('An objective of at most 1200 characters is required.');
  if (!value.instructions.length) throw new Error('Add at least one instruction step.');
  if (!['Beginner', 'Explorer', 'Scientist'].includes(value.difficulty)) throw new Error('Choose a valid difficulty.');
  if (!STATUSES.has(value.status)) throw new Error('Status must be draft or published.');
  return value;
}

// Space Updates persistence
learningRouter.get('/updates', async (_req, res) => {
  try {
    const items = await SpaceUpdate.find().sort({ publicationDate: -1, createdAt: -1 });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load space updates.' });
  }
});

learningRouter.post('/updates', async (req, res) => {
  try {
    const values = validateSpaceUpdate(req.body || {});
    if (await SpaceUpdate.exists({ title: values.title, publicationDate: values.publicationDate })) {
      return res.status(409).json({ message: 'A space update with this title and date already exists.' });
    }
    const item = await SpaceUpdate.create({ ...values, createdBy: req.user._id });
    return res.status(201).json({ item });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'A space update with this title and date already exists.' });
    return res.status(400).json({ message: error.message || 'Invalid space update.' });
  }
});

learningRouter.put('/updates/:id', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'space update')) return;
  try {
    const values = validateSpaceUpdate(req.body || {});
    if (await SpaceUpdate.exists({
      _id: { $ne: req.params.id },
      title: values.title,
      publicationDate: values.publicationDate,
    })) return res.status(409).json({ message: 'A space update with this title and date already exists.' });
    const item = await SpaceUpdate.findByIdAndUpdate(
      req.params.id,
      { $set: values },
      { returnDocument: 'after', runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Space update not found.' });
    return res.json({ item });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'A space update with this title and date already exists.' });
    return res.status(400).json({ message: error.message || 'Invalid space update.' });
  }
});

learningRouter.patch('/updates/:id/publish', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'space update')) return;
  const status = req.body?.status;
  if (!STATUSES.has(status)) return res.status(400).json({ message: 'Status must be draft or published.' });
  try {
    const item = await SpaceUpdate.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after', runValidators: true });
    if (!item) return res.status(404).json({ message: 'Space update not found.' });
    return res.json({ item });
  } catch {
    return res.status(400).json({ message: 'Failed to update space update status.' });
  }
});

learningRouter.delete('/updates/:id', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'space update')) return;
  try {
    const item = await SpaceUpdate.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Space update not found.' });
    return res.json({ message: 'Space update deleted.' });
  } catch {
    return res.status(500).json({ message: 'Failed to delete space update.' });
  }
});

// Learning modules and embedded lesson CRUD
learningRouter.get('/modules', async (_req, res) => {
  try {
    const items = await LearningModule.find().sort({ updatedAt: -1, createdAt: -1 });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load learning modules.' });
  }
});

learningRouter.post('/modules', async (req, res) => {
  try {
    const values = validateLearningModule(req.body || {}, { creating: true });
    if (await LearningModule.exists({ title: values.title, category: values.category })) {
      return res.status(409).json({ message: 'A module with this title already exists in that category.' });
    }
    const item = await LearningModule.create({
      ...values,
      createdBy: req.user._id,
    });
    return res.status(201).json({ item });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'A module with this title already exists in that category.' });
    return res.status(400).json({ message: error.message || 'Invalid learning module.' });
  }
});

learningRouter.put('/modules/:id', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'learning module')) return;
  try {
    const values = validateLearningModule(req.body || {});
    if (await LearningModule.exists({
      _id: { $ne: req.params.id },
      title: values.title,
      category: values.category,
    })) return res.status(409).json({ message: 'A module with this title already exists in that category.' });
    const item = await LearningModule.findByIdAndUpdate(
      req.params.id,
      { $set: values },
      { returnDocument: 'after', runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Learning module not found.' });
    return res.json({ item });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'A module with this title already exists in that category.' });
    return res.status(400).json({ message: error.message || 'Invalid learning module.' });
  }
});

learningRouter.patch('/modules/:id/publish', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'learning module')) return;
  const status = req.body?.status;
  if (!STATUSES.has(status)) return res.status(400).json({ message: 'Status must be draft or published.' });
  try {
    const item = await LearningModule.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after', runValidators: true });
    if (!item) return res.status(404).json({ message: 'Learning module not found.' });
    return res.json({ item });
  } catch {
    return res.status(400).json({ message: 'Failed to update module status.' });
  }
});

learningRouter.delete('/modules/:id', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'learning module')) return;
  try {
    const item = await LearningModule.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Learning module not found.' });
    return res.json({ message: 'Learning module deleted.' });
  } catch {
    return res.status(500).json({ message: 'Failed to delete learning module.' });
  }
});

learningRouter.post('/modules/:id/lessons', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'learning module')) return;
  try {
    const module = await LearningModule.findById(req.params.id);
    if (!module) return res.status(404).json({ message: 'Learning module not found.' });
    const id = `lesson-${crypto.randomUUID()}`;
    const lesson = normalizeLesson(req.body || {}, id, module.lessons.length + 1);
    module.lessons.push(lesson);
    await module.save();
    return res.status(201).json({ item: module });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Invalid lesson.' });
  }
});

learningRouter.put('/modules/:id/lessons/:lessonId', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'learning module')) return;
  try {
    const module = await LearningModule.findById(req.params.id);
    if (!module) return res.status(404).json({ message: 'Learning module not found.' });
    const index = module.lessons.findIndex((lesson) => lesson.id === req.params.lessonId);
    if (index < 0) return res.status(404).json({ message: 'Lesson not found.' });
    module.lessons[index] = normalizeLesson(req.body || {}, req.params.lessonId, module.lessons[index].order);
    await module.save();
    return res.json({ item: module });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Invalid lesson.' });
  }
});

learningRouter.delete('/modules/:id/lessons/:lessonId', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'learning module')) return;
  try {
    const module = await LearningModule.findById(req.params.id);
    if (!module) return res.status(404).json({ message: 'Learning module not found.' });
    const nextLessons = module.lessons.filter((lesson) => lesson.id !== req.params.lessonId);
    if (nextLessons.length === module.lessons.length) return res.status(404).json({ message: 'Lesson not found.' });
    module.lessons = nextLessons.map((lesson, index) => ({ ...lesson.toObject(), order: index + 1 }));
    await module.save();
    return res.json({ item: module });
  } catch {
    return res.status(500).json({ message: 'Failed to delete lesson.' });
  }
});

learningRouter.patch('/modules/:id/lessons/reorder', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'learning module')) return;
  const { lessonIds } = req.body || {};
  if (!Array.isArray(lessonIds) || lessonIds.some((id) => typeof id !== 'string')) {
    return res.status(400).json({ message: 'lessonIds must be an array of lesson IDs.' });
  }
  try {
    const module = await LearningModule.findById(req.params.id);
    if (!module) return res.status(404).json({ message: 'Learning module not found.' });
    if (lessonIds.length !== module.lessons.length || new Set(lessonIds).size !== lessonIds.length ||
      lessonIds.some((id) => !module.lessons.some((lesson) => lesson.id === id))) {
      return res.status(400).json({ message: 'lessonIds must include every module lesson exactly once.' });
    }
    const lessonById = new Map(module.lessons.map((lesson) => [lesson.id, lesson]));
    module.lessons = lessonIds.map((id, index) => ({ ...lessonById.get(id).toObject(), order: index + 1 }));
    await module.save();
    return res.json({ item: module });
  } catch {
    return res.status(500).json({ message: 'Failed to reorder lessons.' });
  }
});

// Experiment catalogue definitions (separate from append-only experiment activity logs)
experimentRouter.get('/', async (_req, res) => {
  try {
    const items = await ExperimentDefinition.find().sort({ createdAt: -1 });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load experiment catalogue.' });
  }
});

experimentRouter.post('/', async (req, res) => {
  try {
    const values = validateExperiment(req.body || {});
    if (await ExperimentDefinition.exists({ title: values.title, categoryId: values.categoryId })) {
      return res.status(409).json({ message: 'An experiment with this title already exists in that category.' });
    }
    const item = await ExperimentDefinition.create({ ...values, createdBy: req.user._id });
    return res.status(201).json({ item });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'An experiment with this title already exists in that category.' });
    return res.status(400).json({ message: error.message || 'Invalid experiment.' });
  }
});

experimentRouter.put('/:id', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'experiment')) return;
  try {
    const values = validateExperiment(req.body || {});
    if (await ExperimentDefinition.exists({
      _id: { $ne: req.params.id },
      title: values.title,
      categoryId: values.categoryId,
    })) return res.status(409).json({ message: 'An experiment with this title already exists in that category.' });
    const item = await ExperimentDefinition.findByIdAndUpdate(
      req.params.id,
      { $set: values },
      { returnDocument: 'after', runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Experiment not found.' });
    return res.json({ item });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'An experiment with this title already exists in that category.' });
    return res.status(400).json({ message: error.message || 'Invalid experiment.' });
  }
});

experimentRouter.patch('/:id/publish', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'experiment')) return;
  const status = req.body?.status;
  if (!STATUSES.has(status)) return res.status(400).json({ message: 'Status must be draft or published.' });
  try {
    const item = await ExperimentDefinition.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after', runValidators: true });
    if (!item) return res.status(404).json({ message: 'Experiment not found.' });
    return res.json({ item });
  } catch {
    return res.status(400).json({ message: 'Failed to update experiment status.' });
  }
});

experimentRouter.delete('/:id', async (req, res) => {
  if (!requireObjectId(req.params.id, res, 'experiment')) return;
  try {
    const item = await ExperimentDefinition.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Experiment not found.' });
    return res.json({ message: 'Experiment deleted.' });
  } catch {
    return res.status(500).json({ message: 'Failed to delete experiment.' });
  }
});

module.exports = { learningRouter, experimentRouter };
