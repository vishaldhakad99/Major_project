import { Router } from 'express';
import mongoose from 'mongoose';
import { body } from 'express-validator';
import { PickupRequest } from '../models/PickupRequest.js';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';
import { Notification } from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';
import { upload, persistUploadedFile } from '../middleware/upload.js';
import { handleValidation } from '../middleware/validate.js';
import { escapeRegex } from '../middleware/security.js';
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
  authorize('citizen', 'admin'),
  upload.single('photo'),
  [
    body('wasteType')
      .isIn(['wet', 'dry', 'recyclable', 'e-waste', 'hazardous'])
      .withMessage('Valid waste type is required'),
    body('address').trim().isLength({ min: 4, max: 260 }).withMessage('Pickup address is required'),
    body('slot').trim().isLength({ min: 3, max: 80 }).withMessage('Time slot is required'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const wardId = req.body.ward || req.user.ward?._id || req.user.ward;
      if (!wardId || !mongoose.Types.ObjectId.isValid(String(wardId))) {
        return res.status(400).json({ message: 'Valid ward is required for pickup scheduling' });
      }

      const photoUrl = req.file
        ? await persistUploadedFile(req.file, 'pickups')
        : undefined;

      const location = parseLocationField(req.body.location);
      const estimatedWeightKg = Math.min(
        500,
        Math.max(0.5, Number(req.body.estimatedWeightKg) || 3.5)
      );

      const pickup = await PickupRequest.create({
        citizen: req.user._id,
        ward: wardId,
        wasteType: req.body.wasteType,
        address: req.body.address,
        location,
        photo: photoUrl,
        slot: req.body.slot,
        estimatedWeightKg,
      });

      const populated = await PickupRequest.findById(pickup._id)
        .populate('ward', 'name code')
        .populate('citizen', 'name email phone');

      res.status(201).json({ pickup: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'citizen') {
      filter.citizen = req.user._id;
    } else if (req.user.role === 'worker') {
      filter.assignedWorker = req.user._id;
    }

    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status);
    }
    if (req.query.wasteType && req.query.wasteType !== 'all') {
      filter.wasteType = String(req.query.wasteType);
    }
    if (req.query.ward && req.query.ward !== 'all' && req.user.role === 'admin') {
      filter.ward = String(req.query.ward);
    }
    if (req.query.search) {
      const rx = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
      filter.address = rx;
    }

    const pickups = await PickupRequest.find(filter)
      .populate('citizen', 'name email phone')
      .populate('ward', 'name code')
      .populate('assignedWorker', 'name phone')
      .populate('assignedVehicle', 'regNumber type')
      .sort({ createdAt: -1 })
      .limit(150);

    res.json({ pickups });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    const pickup = await PickupRequest.findById(req.params.id)
      .populate('citizen', 'name email phone')
      .populate('ward', 'name code center')
      .populate('assignedWorker', 'name phone')
      .populate('assignedVehicle', 'regNumber type status currentLocation')
      .populate('route', 'name status');

    if (!pickup) {
      return res.status(404).json({ message: 'Pickup request not found' });
    }

    const isOwner = String(pickup.citizen?._id) === String(req.user._id);
    const isAssigned =
      pickup.assignedWorker &&
      String(pickup.assignedWorker._id) === String(req.user._id);

    if (req.user.role !== 'admin' && !isOwner && !isAssigned) {
      return res.status(403).json({ message: 'Not authorized to view this pickup' });
    }

    res.json({ pickup });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', protect, async (req, res, next) => {
  try {
    const pickup = await PickupRequest.findById(req.params.id);
    if (!pickup) {
      return res.status(404).json({ message: 'Pickup request not found' });
    }

    const isOwner = String(pickup.citizen) === String(req.user._id);
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({ message: 'Not authorized to cancel this pickup' });
    }

    const allowedStatuses = req.user.role === 'admin' ? ['pending', 'assigned'] : ['pending'];
    if (!allowedStatuses.includes(pickup.status)) {
      return res.status(400).json({
        message: `Cannot cancel a pickup that is already ${pickup.status}`,
      });
    }

    pickup.status = 'cancelled';
    await pickup.save();

    res.json({ pickup });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:id/assign',
  protect,
  authorize('admin'),
  [
    body('assignedWorker').isMongoId().withMessage('Valid worker ID required'),
    body('assignedVehicle').optional({ values: 'falsy' }).isMongoId(),
  ],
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

      let vehicleId = req.body.assignedVehicle || null;
      if (vehicleId) {
        const veh = await Vehicle.findById(vehicleId);
        if (!veh) return res.status(404).json({ message: 'Vehicle not found' });
      }

      const pickup = await PickupRequest.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            assignedWorker: worker._id,
            assignedVehicle: vehicleId,
            status: 'assigned',
          },
        },
        { new: true }
      )
        .populate('citizen', 'name email phone')
        .populate('ward', 'name code')
        .populate('assignedWorker', 'name phone')
        .populate('assignedVehicle', 'regNumber type');

      if (!pickup) {
        return res.status(404).json({ message: 'Pickup request not found' });
      }

      await Notification.create({
        user: pickup.citizen._id,
        title: 'Pickup Assigned',
        message: `Sanitation worker ${worker.name} has been assigned to your ${pickup.wasteType} pickup.`,
        type: 'pickup',
        meta: { pickupId: pickup._id },
      });

      res.json({ pickup });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id/status',
  protect,
  authorize('worker', 'admin'),
  [
    body('status')
      .isIn(['assigned', 'on_the_way', 'collected', 'missed'])
      .withMessage('Invalid status transition'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const existing = await PickupRequest.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: 'Pickup request not found' });
      }

      if (
        req.user.role === 'worker' &&
        String(existing.assignedWorker) !== String(req.user._id)
      ) {
        return res.status(403).json({ message: 'This pickup is not assigned to you' });
      }

      if (existing.status === 'verified' || existing.status === 'cancelled') {
        return res.status(400).json({
          message: `Cannot change status from ${existing.status}`,
        });
      }

      existing.status = req.body.status;
      await existing.save();

      res.json({ pickup: existing });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id/verify',
  protect,
  authorize('worker', 'admin'),
  upload.single('verificationPhoto'),
  [
    body('segregation')
      .isIn(['correct', 'partial', 'none'])
      .withMessage('Segregation quality must be correct, partial, or none'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const segregation = req.body.segregation;
      const pointsMap = { correct: 20, partial: 10, none: 0 };
      const pointsAwarded = pointsMap[segregation];

      const existing = await PickupRequest.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: 'Pickup request not found' });
      }

      if (
        req.user.role === 'worker' &&
        String(existing.assignedWorker) !== String(req.user._id)
      ) {
        return res.status(403).json({ message: 'This pickup is not assigned to you' });
      }

      if (existing.status === 'cancelled') {
        return res.status(400).json({ message: 'Cannot verify a cancelled pickup' });
      }

      const photoUrl = req.file
        ? await persistUploadedFile(req.file, 'verifications')
        : undefined;

      // Atomic conditional update to block concurrent double-verification
      const verified = await PickupRequest.findOneAndUpdate(
        { _id: req.params.id, status: { $ne: 'verified' } },
        {
          $set: {
            status: 'verified',
            segregation,
            pointsAwarded,
            verifiedAt: new Date(),
            ...(photoUrl ? { verificationPhoto: photoUrl } : {}),
          },
        },
        { new: true }
      )
        .populate('citizen', 'name email ecoBalance lifetimePoints streakCount')
        .populate('ward', 'name code')
        .populate('assignedWorker', 'name phone');

      if (!verified) {
        return res.status(409).json({
          message: 'Pickup has already been verified',
        });
      }

      if (pointsAwarded > 0) {
        await creditEcoPoints({
          userId: verified.citizen._id,
          amount: pointsAwarded,
          type: 'earn',
          reason: `Verified ${segregation} segregation (${verified.wasteType} pickup)`,
          refModel: 'PickupRequest',
          refId: verified._id,
          incrementStreak: segregation === 'correct',
          notification: {
            title: `+${pointsAwarded} Eco-Points Credited`,
            message: `Your ${verified.wasteType} pickup was verified as "${segregation}" segregation.`,
            type: 'points',
            meta: { pickupId: verified._id },
          },
        });
      }

      res.json({ pickup: verified, pointsAwarded });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/:id/rate',
  protect,
  authorize('citizen'),
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1 to 5'),
    body('feedback').optional().trim().isLength({ max: 500 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const pickup = await PickupRequest.findOneAndUpdate(
        {
          _id: req.params.id,
          citizen: req.user._id,
          status: 'verified',
          rating: { $exists: false },
        },
        {
          $set: {
            rating: Number(req.body.rating),
            feedback: req.body.feedback || '',
          },
        },
        { new: true }
      );

      if (!pickup) {
        return res.status(400).json({
          message: 'Pickup must be verified and not already rated',
        });
      }

      const credit = await creditEcoPoints({
        userId: req.user._id,
        amount: 5,
        type: 'bonus',
        reason: 'Citizen pickup feedback bonus',
        refModel: 'PickupFeedback',
        refId: pickup._id,
      });

      res.json({
        pickup,
        bonusAwarded: credit.credited ? 5 : 0,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
