import { Router } from 'express';
import { body } from 'express-validator';
import { Ward } from '../models/Ward.js';
import { protect, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { pickFields } from '../middleware/security.js';
import { parseGeoPoint } from '../utils/geo.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const wards = await Ward.find().sort({ code: 1 }).lean();
    res.json({ wards });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Ward name is required'),
    body('code').trim().isLength({ min: 2, max: 30 }).withMessage('Ward code is required'),
    body('population').optional().isInt({ min: 0 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const center = parseGeoPoint(req.body.center);
      const ward = await Ward.create({
        name: req.body.name,
        code: req.body.code.toUpperCase(),
        city: req.body.city || 'Bhopal',
        center,
        population: Number(req.body.population) || 25000,
        description: req.body.description || '',
      });
      res.status(201).json({ ward });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const updates = pickFields(req.body, [
        'name',
        'code',
        'population',
        'description',
      ]);
      if (req.body.center) {
        updates.center = parseGeoPoint(req.body.center);
      }
      const ward = await Ward.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true, runValidators: true }
      );
      if (!ward) return res.status(404).json({ message: 'Ward not found' });
      res.json({ ward });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const ward = await Ward.findByIdAndDelete(req.params.id);
    if (!ward) return res.status(404).json({ message: 'Ward not found' });
    res.json({ message: 'Ward deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
