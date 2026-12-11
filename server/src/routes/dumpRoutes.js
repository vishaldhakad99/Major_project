import { Router } from 'express';
import mongoose from 'mongoose';
import { body } from 'express-validator';
import { DumpReport } from '../models/DumpReport.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload, persistUploadedFile } from '../middleware/upload.js';
import { handleValidation } from '../middleware/validate.js';
import { parseGeoPoint } from '../utils/geo.js';
import { creditEcoPoints } from '../utils/ecoPoints.js';

const router = Router();

function parseLocationField(raw) {
  if (!raw) return parseGeoPoint(null);
  if (typeof raw === 'string') {
    try {
      return parseGeoPoint(JSON.parse(raw));
    } catch {
      return parseGeoPoint(null);
    }
  }
  return parseGeoPoint(raw);
}

router.post(
  '/',
  protect,
  upload.single('photoBefore'),
  [
    body('address').trim().isLength({ min: 4, max: 260 }).withMessage('Location address is required'),
    body('description').trim().isLength({ min: 6, max: 600 }).withMessage('Description is required'),
    body('severity').optional().isIn(['low', 'medium', 'high']),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const wardId = req.body.ward || req.user.ward?._id || req.user.ward;
      if (!wardId || !mongoose.Types.ObjectId.isValid(String(wardId))) {
        return res.status(400).json({ message: 'Valid ward is required' });
      }

      const photoBefore = req.file
        ? await persistUploadedFile(req.file, 'dumps')
        : undefined;

      const dump = await DumpReport.create({
        reporter: req.user._id,
        ward: wardId,
        location: parseLocationField(req.body.location),
        address: req.body.address,
        photoBefore,
        description: req.body.description,
        severity: req.body.severity || 'medium',
      });

      const populated = await DumpReport.findById(dump._id)
        .populate('ward', 'name code')
        .populate('reporter', 'name email');

      res.status(201).json({ dump: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'citizen' && req.query.mine === 'true') {
      filter.reporter = req.user._id;
    } else if (req.user.role === 'worker') {
      if (req.query.scope === 'assigned') {
        filter.assignedWorker = req.user._id;
      } else {
        filter.$or = [
          { assignedWorker: req.user._id },
          ...(req.user.ward ? [{ ward: req.user.ward._id || req.user.ward }] : []),
        ];
      }
    }

    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status);
    }
    if (req.query.severity && req.query.severity !== 'all') {
      filter.severity = String(req.query.severity);
    }
    if (req.query.ward && req.query.ward !== 'all') {
      filter.ward = String(req.query.ward);
    }

    const dumps = await DumpReport.find(filter)
      .populate('reporter', 'name email')
      .populate('ward', 'name code')
      .populate('assignedWorker', 'name phone')
      .sort({ createdAt: -1 })
      .limit(150);

    res.json({ dumps });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:id/assign',
  protect,
  authorize('admin'),
  [body('assignedWorker').isMongoId().withMessage('Valid worker ID required')],
  handleValidation,
  async (req, res, next) => {
    try {
      const worker = await User.findOne({
        _id: req.body.assignedWorker,
        role: 'worker',
      });
      if (!worker) {
        return res.status(404).json({ message: 'Sanitation worker not found' });
      }

      const dump = await DumpReport.findOneAndUpdate(
        { _id: req.params.id, status: { $ne: 'cleared' } },
        {
          $set: {
            assignedWorker: worker._id,
            status: 'assigned',
          },
        },
        { new: true }
      )
        .populate('ward', 'name code')
        .populate('reporter', 'name email')
        .populate('assignedWorker', 'name phone');

      if (!dump) {
        return res.status(404).json({ message: 'Open dump hotspot not found' });
      }

      await Notification.create({
        user: worker._id,
        title: 'Dump Clearance Assigned',
        message: `Clearance task assigned at ${dump.address} (${dump.severity} severity).`,
        type: 'dump',
        meta: { dumpId: dump._id },
      });

      res.json({ dump });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id/clear',
  protect,
  authorize('worker', 'admin'),
  upload.single('photoAfter'),
  async (req, res, next) => {
    try {
      const existing = await DumpReport.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: 'Dump report not found' });
      }

      if (
        req.user.role === 'worker' &&
        existing.assignedWorker &&
        String(existing.assignedWorker) !== String(req.user._id)
      ) {
        return res.status(403).json({ message: 'This dump hotspot is assigned to another worker' });
      }

      const photoAfter = req.file
        ? await persistUploadedFile(req.file, 'dumps')
        : undefined;

      // Atomic conditional update to prevent double clearance bonus
      const cleared = await DumpReport.findOneAndUpdate(
        { _id: req.params.id, status: { $ne: 'cleared' }, bonusPointsCredited: false },
        {
          $set: {
            status: 'cleared',
            clearedAt: new Date(),
            clearanceNotes: req.body.clearanceNotes || 'Cleared and sanitized by BMC crew.',
            bonusPointsCredited: true,
            ...(photoAfter ? { photoAfter } : {}),
            ...(req.user.role === 'worker' && !existing.assignedWorker
              ? { assignedWorker: req.user._id }
              : {}),
          },
        },
        { new: true }
      )
        .populate('ward', 'name code')
        .populate('reporter', 'name email')
        .populate('assignedWorker', 'name phone');

      if (!cleared) {
        return res.status(409).json({ message: 'Dump hotspot is already cleared' });
      }

      await creditEcoPoints({
        userId: cleared.reporter._id,
        amount: 30,
        type: 'bonus',
        reason: `Civic dump hotspot cleared at ${cleared.address}`,
        refModel: 'DumpReport',
        refId: cleared._id,
        notification: {
          title: 'Dump Cleared! +30 Eco-Points',
          message: `The hotspot you reported at ${cleared.address} has been cleared.`,
          type: 'dump',
          meta: { dumpId: cleared._id },
        },
      });

      res.json({ dump: cleared, bonusAwarded: 30 });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
