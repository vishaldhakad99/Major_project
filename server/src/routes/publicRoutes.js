import { Router } from 'express';
import { Ward } from '../models/Ward.js';
import { PickupRequest } from '../models/PickupRequest.js';
import { DumpReport } from '../models/DumpReport.js';
import { Vehicle } from '../models/Vehicle.js';
import { EcoPointTransaction } from '../models/EcoPointTransaction.js';

const router = Router();

router.get('/wards', async (_req, res, next) => {
  try {
    const wards = await Ward.find().sort({ code: 1 }).lean();
    res.json({ wards });
  } catch (err) {
    next(err);
  }
});

router.get('/stats', async (_req, res, next) => {
  try {
    const [
      wardsCount,
      totalPickups,
      verifiedPickups,
      clearedDumps,
      openDumps,
      activeVehicles,
      weightAgg,
      pointsAgg,
    ] = await Promise.all([
      Ward.countDocuments(),
      PickupRequest.countDocuments({ status: { $ne: 'cancelled' } }),
      PickupRequest.countDocuments({ status: 'verified' }),
      DumpReport.countDocuments({ status: 'cleared' }),
      DumpReport.countDocuments({ status: { $in: ['open', 'assigned'] } }),
      Vehicle.countDocuments({ status: 'on_route' }),
      PickupRequest.aggregate([
        { $match: { status: { $in: ['collected', 'verified'] } } },
        { $group: { _id: null, totalKg: { $sum: '$estimatedWeightKg' } } },
      ]),
      EcoPointTransaction.aggregate([
        { $match: { type: { $in: ['earn', 'bonus'] } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    const totalKgDiverted = Number((weightAgg[0]?.totalKg || 0).toFixed(1));
    const co2SavedKg = Number((totalKgDiverted * 0.82).toFixed(1));

    res.json({
      pilot: {
        city: 'Bhopal',
        pilotWards: wardsCount,
        totalPickups,
        verifiedPickups,
        clearedDumps,
        openDumps,
        activeVehicles,
        totalKgDiverted,
        co2SavedKg,
        ecoPointsIssued: pointsAgg[0]?.total || 0,
      },
      civicContext: {
        indiaMswTpd: '1.7 Lakh TPD',
        bhopalMswTpd: '850 TPD',
        bhopalTotalWards: 85,
        bhopalGpsVehicles: 469,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/dumps', async (req, res, next) => {
  try {
    const statusParam = String(req.query.status || 'all').toLowerCase();
    const filter = {};
    if (statusParam === 'active') {
      filter.status = { $in: ['open', 'assigned'] };
    } else if (statusParam === 'cleared') {
      filter.status = 'cleared';
    }

    const dumps = await DumpReport.find(filter)
      .select('ward location address description severity status clearedAt createdAt')
      .populate('ward', 'name code')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({ dumps });
  } catch (err) {
    next(err);
  }
});

export default router;
