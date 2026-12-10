import crypto from 'crypto';
import { Router } from 'express';
import { body } from 'express-validator';
import { Reward } from '../models/Reward.js';
import { Redemption } from '../models/Redemption.js';
import { Notification } from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { pickFields } from '../middleware/security.js';
import { debitEcoPoints } from '../utils/ecoPoints.js';

const router = Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (!(req.user.role === 'admin' && req.query.includeInactive === 'true')) {
      filter.isActive = true;
    }
    if (req.query.category && req.query.category !== 'all') {
      filter.category = String(req.query.category);
    }

    const rewards = await Reward.find(filter).sort({ pointsCost: 1 }).lean();
    res.json({ rewards });
  } catch (err) {
    next(err);
  }
});

router.get('/redemptions/me', protect, async (req, res, next) => {
  try {
    const redemptions = await Redemption.find({ user: req.user._id })
      .populate('reward', 'title category partnerName pointsCost')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ redemptions });
  } catch (err) {
    next(err);
  }
});

router.get(
  '/redemptions',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const filter = {};
      if (req.query.status && req.query.status !== 'all') {
        filter.status = String(req.query.status);
      }

      const redemptions = await Redemption.find(filter)
        .populate('user', 'name email phone')
        .populate('reward', 'title category partnerName pointsCost')
        .sort({ createdAt: -1 })
        .limit(100);

      res.json({ redemptions });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/redemptions/:id/fulfill',
  protect,
  authorize('admin'),
  async (req, res, next) => {
    try {
      const nextStatus =
        req.body.status === 'cancelled' ? 'cancelled' : 'fulfilled';
      const redemption = await Redemption.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            status: nextStatus,
            ...(nextStatus === 'fulfilled' ? { fulfilledAt: new Date() } : {}),
          },
        },
        { new: true }
      )
        .populate('user', 'name email')
        .populate('reward', 'title partnerName');

      if (!redemption) {
        return res.status(404).json({ message: 'Redemption not found' });
      }
      res.json({ redemption });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('title').trim().isLength({ min: 3, max: 140 }),
    body('description').trim().isLength({ min: 6, max: 500 }),
    body('category').isIn(['utilities', 'goods', 'vouchers', 'groceries']),
    body('pointsCost').isInt({ min: 1 }),
    body('stock').isInt({ min: 0 }),
    body('partnerName').trim().isLength({ min: 2, max: 120 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const reward = await Reward.create({
        title: req.body.title,
        description: req.body.description,
        category: req.body.category,
        pointsCost: Number(req.body.pointsCost),
        stock: Number(req.body.stock),
        partnerName: req.body.partnerName,
        image: req.body.image || undefined,
        isActive: req.body.isActive !== false,
      });

      res.status(201).json({ reward });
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
        'title',
        'description',
        'category',
        'pointsCost',
        'stock',
        'partnerName',
        'image',
        'isActive',
      ]);
      const reward = await Reward.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true, runValidators: true }
      );
      if (!reward) return res.status(404).json({ message: 'Reward not found' });
      res.json({ reward });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/:id/redeem', protect, async (req, res, next) => {
  try {
    // Step 1: Atomically reserve 1 unit of stock if active and in stock
    const reward = await Reward.findOneAndUpdate(
      { _id: req.params.id, isActive: true, stock: { $gt: 0 } },
      { $inc: { stock: -1 } },
      { new: true }
    );

    if (!reward) {
      return res.status(400).json({
        message: 'Reward is unavailable or out of stock',
      });
    }

    // Step 2: Atomically debit ecoBalance if sufficient
    const couponCode = `KB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const debit = await debitEcoPoints({
      userId: req.user._id,
      amount: reward.pointsCost,
      reason: `Redeemed: ${reward.title}`,
      refModel: 'Reward',
      refId: undefined, // allow multiple redemptions of the same reward catalog item
    });

    if (!debit.debited) {
      // Roll back reserved stock
      await Reward.updateOne({ _id: reward._id }, { $inc: { stock: 1 } });
      return res.status(400).json({
        message: `Insufficient Eco-Points. You need ${reward.pointsCost} pts.`,
      });
    }

    const redemption = await Redemption.create({
      user: req.user._id,
      reward: reward._id,
      pointsSpent: reward.pointsCost,
      couponCode,
      status: 'issued',
    });

    await Notification.create({
      user: req.user._id,
      title: 'Reward Redeemed!',
      message: `Coupon ${couponCode} issued for ${reward.title}.`,
      type: 'points',
      meta: { redemptionId: redemption._id, couponCode },
    });

    const populated = await Redemption.findById(redemption._id).populate(
      'reward',
      'title category partnerName pointsCost'
    );

    res.status(201).json({
      redemption: populated,
      ecoBalance: debit.user.ecoBalance,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
