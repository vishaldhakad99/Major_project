import { Router } from 'express';
import { PickupRequest } from '../models/PickupRequest.js';
import { DumpReport } from '../models/DumpReport.js';
import { Vehicle } from '../models/Vehicle.js';
import { Ward } from '../models/Ward.js';
import { User } from '../models/User.js';
import { EcoPointTransaction } from '../models/EcoPointTransaction.js';
import { protect, authorize } from '../middleware/auth.js';
import { escapeRegex, pickFields } from '../middleware/security.js';
import { csvEscape } from '../utils/geo.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/analytics', async (_req, res, next) => {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const fourteenDaysAgo = new Date(now.getTime() - 13 * 24 * 60 * 60 * 1000);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const [
      todaysPickups,
      totalActivePickups,
      completedOrVerified,
      verifiedPickups,
      correctSegregation,
      activeVehicles,
      openDumps,
      pointsAgg,
      dailyTrendRaw,
      categoryRaw,
      wardComplianceRaw,
      wards,
    ] = await Promise.all([
      PickupRequest.countDocuments({
        createdAt: { $gte: startOfToday },
        status: { $ne: 'cancelled' },
      }),
      PickupRequest.countDocuments({ status: { $ne: 'cancelled' } }),
      PickupRequest.countDocuments({ status: { $in: ['collected', 'verified'] } }),
      PickupRequest.countDocuments({ status: 'verified' }),
      PickupRequest.countDocuments({ status: 'verified', segregation: 'correct' }),
      Vehicle.countDocuments({ status: 'on_route' }),
      DumpReport.countDocuments({ status: { $in: ['open', 'assigned'] } }),
      EcoPointTransaction.aggregate([
        { $match: { type: { $in: ['earn', 'bonus'] } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      PickupRequest.aggregate([
        {
          $match: {
            createdAt: { $gte: fourteenDaysAgo },
            status: { $ne: 'cancelled' },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            total: { $sum: 1 },
            verified: {
              $sum: { $cond: [{ $eq: ['$status', 'verified'] }, 1, 0] },
            },
            kg: { $sum: '$estimatedWeightKg' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      PickupRequest.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: '$wasteType', count: { $sum: 1 } } },
      ]),
      PickupRequest.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: '$ward',
            total: { $sum: 1 },
            verified: {
              $sum: { $cond: [{ $eq: ['$status', 'verified'] }, 1, 0] },
            },
            correct: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ['$status', 'verified'] },
                      { $eq: ['$segregation', 'correct'] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
      Ward.find().sort({ code: 1 }).lean(),
    ]);

    const completionRate = totalActivePickups
      ? Math.round((completedOrVerified / totalActivePickups) * 100)
      : 0;
    const segregationCompliance = verifiedPickups
      ? Math.round((correctSegregation / verifiedPickups) * 100)
      : 0;

    // Fill 14-day timeline gaps cleanly
    const trendMap = Object.fromEntries(dailyTrendRaw.map((d) => [d._id, d]));
    const trend14Days = [];
    for (let i = 13; i >= 0; i--) {
      const dt = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const iso = dt.toISOString().slice(0, 10);
      const entry = trendMap[iso];
      trend14Days.push({
        date: iso,
        label: dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        total: entry?.total || 0,
        verified: entry?.verified || 0,
        kg: Number((entry?.kg || 0).toFixed(1)),
      });
    }

    const wardStatsMap = Object.fromEntries(
      wardComplianceRaw.map((w) => [String(w._id), w])
    );
    const wardCompliance = wards.map((w) => {
      const s = wardStatsMap[String(w._id)];
      const compliancePct =
        s && s.verified > 0 ? Math.round((s.correct / s.verified) * 100) : 0;
      return {
        wardId: w._id,
        code: w.code,
        name: w.name.split('(')[0].trim(),
        totalPickups: s?.total || 0,
        verifiedPickups: s?.verified || 0,
        compliancePct,
      };
    });

    res.json({
      kpis: {
        todaysPickups,
        totalPickups: totalActivePickups,
        completionRate,
        segregationCompliance,
        activeVehicles,
        openDumps,
        pointsIssued: pointsAgg[0]?.total || 0,
      },
      trend14Days,
      wasteCategories: categoryRaw.map((c) => ({
        name: c._id,
        value: c.count,
      })),
      wardCompliance,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/export/pickups', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = String(req.query.status);
    }
    if (req.query.ward && req.query.ward !== 'all') {
      filter.ward = String(req.query.ward);
    }

    const pickups = await PickupRequest.find(filter)
      .populate('citizen', 'name email')
      .populate('ward', 'name code')
      .populate('assignedWorker', 'name')
      .sort({ createdAt: -1 })
      .limit(1000)
      .lean();

    const headers = [
      'Request ID',
      'Date',
      'Ward',
      'Citizen',
      'Waste Type',
      'Address',
      'Slot',
      'Status',
      'Segregation',
      'Points Awarded',
      'Weight (kg)',
      'Assigned Worker',
    ];

    const rows = pickups.map((p) =>
      [
        p._id,
        new Date(p.createdAt).toISOString(),
        p.ward?.name || '',
        p.citizen?.name || '',
        p.wasteType,
        p.address,
        p.slot,
        p.status,
        p.segregation || '',
        p.pointsAwarded || 0,
        p.estimatedWeightKg || 0,
        p.assignedWorker?.name || '',
      ]
        .map(csvEscape)
        .join(',')
    );

    const csv = [headers.map(csvEscape).join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="kachara-bazar-bhopal-pickups.csv"'
    );
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role && req.query.role !== 'all') {
      filter.role = String(req.query.role);
    }
    if (req.query.search) {
      const rx = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }

    const users = await User.find(filter)
      .populate('ward', 'name code')
      .sort({ createdAt: -1 })
      .limit(200);

    res.json({ users: users.map((u) => u.toSafeJSON()) });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    const updates = pickFields(req.body, ['role', 'ward', 'isActive', 'name']);
    if (updates.role && !['citizen', 'worker', 'admin'].includes(updates.role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    ).populate('ward', 'name code');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
});

export default router;
