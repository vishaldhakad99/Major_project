import { Router } from 'express';
import { EcoPointTransaction } from '../models/EcoPointTransaction.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/ledger', protect, async (req, res, next) => {
  try {
    const transactions = await EcoPointTransaction.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({
      ecoBalance: req.user.ecoBalance,
      lifetimePoints: req.user.lifetimePoints,
      streakCount: req.user.streakCount,
      transactions,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
