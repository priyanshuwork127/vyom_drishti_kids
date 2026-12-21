const express = require('express');
const SpaceCatalogItem = require('../models/SpaceCatalogItem');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireRole('kid'));
const CATALOG_KINDS = new Set([
  'planet',
  'satellite',
  'rocket-body',
  'rocket-engine',
  'rocket-fuel',
  'rocket-preset',
  'rocket-color',
]);

// Active catalog configuration is public educational content; writes remain Admin-only.
router.get('/:kind', async (req, res) => {
  const { kind } = req.params;
  if (!CATALOG_KINDS.has(kind)) {
    return res.status(400).json({ message: 'Unknown space catalog type.' });
  }
  try {
    const items = await SpaceCatalogItem.find({ kind, isActive: true })
      .select('slug name description configuration')
      .sort({ name: 1 });
    return res.json({ items });
  } catch {
    return res.status(500).json({ message: 'Failed to load space catalog.' });
  }
});

module.exports = router;
