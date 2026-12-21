const express = require('express');
const mongoose = require('mongoose');
const SpaceCatalogItem = require('../models/SpaceCatalogItem');

const router = express.Router();
const CATALOG_KINDS = new Set([
  'planet',
  'satellite',
  'rocket-body',
  'rocket-engine',
  'rocket-fuel',
  'rocket-preset',
  'rocket-color',
]);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function requirePositiveNumber(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive number.`);
  }
}

function validateConfiguration(kind, configuration) {
  const requireFields = (source, fields, label) => {
    if (!isPlainObject(source)) throw new Error(`${label} configuration is required.`);
    fields.forEach((field) => requirePositiveNumber(source[field], `${label} ${field}`));
  };

  if (kind === 'planet') {
    requireFields(configuration.metrics, ['massKg', 'diameterKm', 'distanceMillionKm', 'orbitalPeriodDays'], 'Planet metric');
    if (!isPlainObject(configuration.visual)) throw new Error('Planet visual configuration is required.');
  } else if (kind === 'satellite') {
    requireFields(configuration.metrics, ['altitudeKm', 'orbitalPeriodMin'], 'Satellite metric');
    if (typeof configuration.metrics.inclinationDeg !== 'number' || !Number.isFinite(configuration.metrics.inclinationDeg)) {
      throw new Error('Satellite inclinationDeg must be a number.');
    }
    if (!isPlainObject(configuration.simulation)) throw new Error('Satellite simulation configuration is required.');
  } else if (kind === 'rocket-body') {
    requireFields(configuration, ['baseDryMassKg', 'stageStructureMassKg', 'maxPayloadKg', 'maxFuelCapacityKg'], 'Rocket body');
  } else if (kind === 'rocket-engine') {
    requireFields(configuration, ['defaultThrustKn', 'minThrustKn', 'maxThrustKn', 'engineMassKg'], 'Rocket engine');
    if (configuration.minThrustKn > configuration.maxThrustKn) throw new Error('Rocket engine minimum thrust cannot exceed maximum thrust.');
  } else if (kind === 'rocket-fuel') {
    if (!String(configuration.name || '').trim()) throw new Error('Rocket fuel configuration requires a name.');
  } else if (kind === 'rocket-preset') {
    if (!String(configuration.label || '').trim() || !isPlainObject(configuration.config)) {
      throw new Error('Rocket preset requires a label and config object.');
    }
    requireFields(configuration.config, ['engineThrustKn', 'fuelCapacityKg', 'stages'], 'Rocket preset');
  } else if (kind === 'rocket-color') {
    if (!/^#[0-9a-fA-F]{6}$/.test(String(configuration.hex || ''))) {
      throw new Error('Rocket color must include a six-digit hex value.');
    }
  }
}

function validateCatalogInput(body, { partial = false, kind } = {}) {
  const input = {};
  if (!partial || Object.hasOwn(body, 'slug')) input.slug = String(body.slug || '').trim().toLowerCase();
  if (!partial || Object.hasOwn(body, 'name')) input.name = String(body.name || '').trim();
  if (!partial || Object.hasOwn(body, 'description')) input.description = String(body.description || '').trim();
  if (!partial || Object.hasOwn(body, 'configuration')) input.configuration = body.configuration;
  if (!partial || Object.hasOwn(body, 'isActive')) input.isActive = body.isActive;

  if ('slug' in input && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) {
    throw new Error('Key must use lowercase letters, numbers, and hyphens.');
  }
  if ('name' in input && (!input.name || input.name.length > 120)) {
    throw new Error('Name is required and must be 120 characters or fewer.');
  }
  if ('description' in input && input.description.length > 3000) {
    throw new Error('Description must be 3000 characters or fewer.');
  }
  if ('configuration' in input) {
    if (!isPlainObject(input.configuration)) {
      throw new Error('Configuration must be a JSON object.');
    }
    if (JSON.stringify(input.configuration).length > 100000) {
      throw new Error('Configuration is too large.');
    }
    validateConfiguration(kind, input.configuration);
  }
  if ('isActive' in input && typeof input.isActive !== 'boolean') {
    throw new Error('isActive must be a boolean.');
  }
  return input;
}

router.post('/defaults/:kind', async (req, res) => {
  const { kind } = req.params;
  if (!CATALOG_KINDS.has(kind)) {
    return res.status(400).json({ message: 'Unknown space catalog type.' });
  }
  const defaults = req.body?.items;
  if (!Array.isArray(defaults) || defaults.length > 100) {
    return res.status(400).json({ message: 'Provide up to 100 catalog defaults.' });
  }
  try {
    const records = defaults.map((record) => ({
      ...validateCatalogInput(record || {}, { kind }),
      kind,
      createdBy: req.user._id,
    }));
    const slugs = records.map((record) => record.slug);
    if (new Set(slugs).size !== slugs.length) {
      return res.status(400).json({ message: 'Catalog defaults contain duplicate keys.' });
    }
    if (records.length === 0) return res.json({ imported: 0 });

    const result = await SpaceCatalogItem.bulkWrite(
      records.map((record) => ({
        updateOne: {
          filter: { kind, slug: record.slug },
          update: { $setOnInsert: record },
          upsert: true,
        },
      })),
      { ordered: false }
    );
    return res.json({ imported: result.upsertedCount || 0 });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'A catalog record with this key already exists.' });
    return res.status(400).json({ message: error.message || 'Could not import catalog defaults.' });
  }
});

router.get('/:kind', async (req, res) => {
  const { kind } = req.params;
  if (!CATALOG_KINDS.has(kind)) {
    return res.status(400).json({ message: 'Unknown space catalog type.' });
  }
  try {
    const items = await SpaceCatalogItem.find({ kind }).sort({ name: 1 });
    return res.json({ items });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load catalog records.' });
  }
});

router.post('/:kind', async (req, res) => {
  const { kind } = req.params;
  if (!CATALOG_KINDS.has(kind)) {
    return res.status(400).json({ message: 'Unknown space catalog type.' });
  }
  try {
    const values = validateCatalogInput(req.body || {}, { kind });
    const item = await SpaceCatalogItem.create({ ...values, kind, createdBy: req.user._id });
    return res.status(201).json({ item });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'A catalog record with this key already exists.' });
    }
    return res.status(400).json({ message: error.message || 'Invalid catalog record.' });
  }
});

router.put('/:kind/:id', async (req, res) => {
  const { kind, id } = req.params;
  if (!CATALOG_KINDS.has(kind)) {
    return res.status(400).json({ message: 'Unknown space catalog type.' });
  }
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid catalog record ID.' });
  }
  try {
    const values = validateCatalogInput(req.body || {}, { partial: true, kind });
    const item = await SpaceCatalogItem.findOneAndUpdate(
      { _id: id, kind },
      { $set: values },
      { returnDocument: 'after', runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Catalog record not found.' });
    return res.json({ item });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'A catalog record with this key already exists.' });
    }
    return res.status(400).json({ message: error.message || 'Invalid catalog record.' });
  }
});

router.delete('/:kind/:id', async (req, res) => {
  const { kind, id } = req.params;
  if (!CATALOG_KINDS.has(kind)) {
    return res.status(400).json({ message: 'Unknown space catalog type.' });
  }
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid catalog record ID.' });
  }
  try {
    const item = await SpaceCatalogItem.findOneAndDelete({ _id: id, kind });
    if (!item) return res.status(404).json({ message: 'Catalog record not found.' });
    return res.json({ message: 'Catalog record deleted.' });
  } catch {
    return res.status(500).json({ message: 'Failed to delete catalog record.' });
  }
});

module.exports = router;
