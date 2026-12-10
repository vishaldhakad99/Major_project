import { Router } from 'express';
import { body } from 'express-validator';
import { Announcement } from '../models/Announcement.js';
import { protect, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { emitAnnouncement } from '../sockets/index.js';

const router = Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.user.role === 'citizen' || req.user.role === 'worker') {
      const wardId = req.user.ward?._id || req.user.ward;
      filter.$or = [{ ward: null }, ...(wardId ? [{ ward: wardId }] : [])];
    } else if (req.query.includeInactive === 'true') {
      delete filter.isActive;
    }

    const announcements = await Announcement.find(filter)
      .populate('ward', 'name code')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(40);

    res.json({ announcements });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('title').trim().isLength({ min: 4, max: 150 }).withMessage('Title is required'),
    body('body').trim().isLength({ min: 6, max: 1000 }).withMessage('Announcement body is required'),
    body('priority').optional().isIn(['info', 'warning', 'urgent']),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const wardId = req.body.ward || null;
      const announcement = await Announcement.create({
        title: req.body.title,
        body: req.body.body,
        ward: wardId,
        priority: req.body.priority || 'info',
        createdBy: req.user._id,
      });

      const populated = await Announcement.findById(announcement._id)
        .populate('ward', 'name code')
        .populate('createdBy', 'name');

      emitAnnouncement(wardId, populated);

      res.status(201).json({ announcement: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Announcement not found' });
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
