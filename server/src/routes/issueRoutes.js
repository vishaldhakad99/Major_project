import { Router } from 'express';
import { body } from 'express-validator';
import { IssueReport } from '../models/IssueReport.js';
import { protect, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { pickFields } from '../middleware/security.js';

const router = Router();

router.get('/', protect, authorize('worker', 'admin'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'worker') {
      filter.reporter = req.user._id;
    }
    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status);
    }

    const issues = await IssueReport.find(filter)
      .populate('reporter', 'name email phone')
      .populate('ward', 'name code')
      .populate('vehicle', 'regNumber type')
      .populate('route', 'name')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ issues });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  protect,
  authorize('worker', 'admin'),
  [
    body('category')
      .isIn(['roadblock', 'breakdown', 'overflowing_bin', 'safety', 'other'])
      .withMessage('Valid category is required'),
    body('description').trim().isLength({ min: 6, max: 800 }).withMessage('Description is required'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const issue = await IssueReport.create({
        reporter: req.user._id,
        ward: req.body.ward || req.user.ward?._id || req.user.ward,
        vehicle: req.body.vehicle || undefined,
        route: req.body.route || undefined,
        category: req.body.category,
        description: req.body.description,
      });

      const populated = await IssueReport.findById(issue._id)
        .populate('reporter', 'name')
        .populate('ward', 'name code')
        .populate('vehicle', 'regNumber');

      res.status(201).json({ issue: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('status').optional().isIn(['open', 'investigating', 'resolved']),
    body('adminNotes').optional().trim().isLength({ max: 500 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const updates = pickFields(req.body, ['status', 'adminNotes']);
      if (updates.status === 'resolved') {
        updates.resolvedAt = new Date();
      }
      const issue = await IssueReport.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true }
      )
        .populate('reporter', 'name email')
        .populate('ward', 'name code')
        .populate('vehicle', 'regNumber');

      if (!issue) return res.status(404).json({ message: 'Issue report not found' });
      res.json({ issue });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
