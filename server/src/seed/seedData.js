import bcrypt from 'bcryptjs';
import { Ward } from '../models/Ward.js';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';
import { PickupRequest } from '../models/PickupRequest.js';
import { Route } from '../models/Route.js';
import { DumpReport } from '../models/DumpReport.js';
import { Reward } from '../models/Reward.js';
import { Redemption } from '../models/Redemption.js';
import { EcoPointTransaction } from '../models/EcoPointTransaction.js';
import { Announcement } from '../models/Announcement.js';
import { IssueReport } from '../models/IssueReport.js';
import { Notification } from '../models/Notification.js';

const BHOPAL_WARDS = [
  {
    name: 'Arera Colony (Ward 45)',
    code: 'BPL-W45',
    city: 'Bhopal',
    center: { type: 'Point', coordinates: [77.4342, 23.2156] },
    population: 42500,
    description: 'Residential green-belt zone covering E-1 to E-7 sectors and Bittan Market.',
  },
  {
    name: 'MP Nagar (Ward 43)',
    code: 'BPL-W43',
    city: 'Bhopal',
    center: { type: 'Point', coordinates: [77.4349, 23.2332] },
    population: 38200,
    description: 'Commercial & coaching hub Zone I & II, DB City corridor, and Chetak Bridge.',
  },
  {
    name: 'Kolar Road (Ward 81)',
    code: 'BPL-W81',
    city: 'Bhopal',
    center: { type: 'Point', coordinates: [77.4178, 23.1765] },
    population: 54000,
    description: 'Rapidly growing southern residential corridor near Kolar Dam road & Chunabhatti.',
  },
  {
    name: 'Habibganj & Saket Nagar (Ward 46)',
    code: 'BPL-W46',
    city: 'Bhopal',
    center: { type: 'Point', coordinates: [77.4452, 23.2248] },
    population: 36800,
    description: 'Transit-oriented zone around Rani Kamalapati Railway Station and AIIMS link road.',
  },
  {
    name: 'Shahpura & Gulmohar (Ward 48)',
    code: 'BPL-W48',
    city: 'Bhopal',
    center: { type: 'Point', coordinates: [77.4285, 23.2008] },
    population: 41000,
    description: 'Lake-adjacent residential neighborhoods around Shahpura Lake and Manisha Market.',
  },
  {
    name: 'TT Nagar & New Market (Ward 31)',
    code: 'BPL-W31',
    city: 'Bhopal',
    center: { type: 'Point', coordinates: [77.3995, 23.2355] },
    population: 34900,
    description: 'Central civic core covering New Market, Roshanpura Square, and Link Road 1.',
  },
  {
    name: 'Govindpura & BHEL (Ward 59)',
    code: 'BPL-W59',
    city: 'Bhopal',
    center: { type: 'Point', coordinates: [77.4628, 23.2496] },
    population: 48600,
    description: 'Industrial estate & BHEL township sectors including Piplani and Barkheda.',
  },
  {
    name: 'Chowk Bazaar & Old Bhopal (Ward 18)',
    code: 'BPL-W18',
    city: 'Bhopal',
    center: { type: 'Point', coordinates: [77.4036, 23.2599] },
    population: 52300,
    description: 'Heritage market lanes near Upper Lake, Moti Masjid, and Peer Gate.',
  },
];

let seedPromise = null;

export async function seedIfEmpty() {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    // Drop legacy non-schema unique indexes (e.g. stale `mobile_1` from shared test DBs)
    try {
      const indexes = await User.collection.indexes();
      for (const idx of indexes) {
        if (
          idx.unique &&
          idx.name !== '_id_' &&
          idx.name !== 'email_1'
        ) {
          await User.collection.dropIndex(idx.name).catch(() => {});
        }
      }
    } catch {
      // Collection does not exist yet
    }

    const [wardCount, demoCount] = await Promise.all([
      Ward.countDocuments(),
      User.countDocuments({
        email: {
          $in: [
            'admin@kachrabazar.in',
            'worker1@kachrabazar.in',
            'citizen@kachrabazar.in',
          ],
        },
      }),
    ]);

    if (wardCount > 0 && demoCount === 3) {
      return { seeded: false };
    }

    // Ensure Bhopal pilot wards exist
    for (const wardData of BHOPAL_WARDS) {
      await Ward.updateOne(
        { code: wardData.code },
        { $setOnInsert: wardData },
        { upsert: true }
      );
    }
    const wards = await Ward.find().sort({ code: 1 });
    const wardMap = Object.fromEntries(wards.map((w) => [w.code, w]));

    const wArera = wardMap['BPL-W45'] || wards[0];
    const wMP = wardMap['BPL-W43'] || wards[1];
    const wKolar = wardMap['BPL-W81'] || wards[2];
    const wHabib = wardMap['BPL-W46'] || wards[3];
    const wShahpura = wardMap['BPL-W48'] || wards[4];
    const wTT = wardMap['BPL-W31'] || wards[5];
    const wBhel = wardMap['BPL-W59'] || wards[6];
    const wOld = wardMap['BPL-W18'] || wards[7];

    const passwordHash = await bcrypt.hash('Demo@1234', 10);

    const seedUsersSpec = [
      {
        name: 'Rajesh Sharma',
        email: 'admin@kachrabazar.in',
        phone: '9826011001',
        passwordHash,
        role: 'admin',
        ward: wTT._id,
        address: 'BMC Smart City Command Cell, Mata Mandir, Bhopal',
        ecoBalance: 0,
        lifetimePoints: 0,
        streakCount: 0,
      },
      {
        name: 'Ramesh Verma',
        email: 'worker1@kachrabazar.in',
        phone: '9826022001',
        passwordHash,
        role: 'worker',
        ward: wArera._id,
        address: 'BMC Ward 45 Depot, Bittan Market, Bhopal',
      },
      {
        name: 'Suresh Yadav',
        email: 'worker2@kachrabazar.in',
        phone: '9826022002',
        passwordHash,
        role: 'worker',
        ward: wMP._id,
        address: 'BMC Zone II Transfer Station, MP Nagar, Bhopal',
      },
      {
        name: 'Mahesh Patel',
        email: 'worker3@kachrabazar.in',
        phone: '9826022003',
        passwordHash,
        role: 'worker',
        ward: wKolar._id,
        address: 'BMC Kolar Sector Depot, Bhopal',
      },
      {
        name: 'Ananya Tiwari',
        email: 'citizen@kachrabazar.in',
        phone: '9826033001',
        passwordHash,
        role: 'citizen',
        ward: wArera._id,
        address: 'E-4/112 Arera Colony, Near 10 No. Market, Bhopal',
        ecoBalance: 185,
        lifetimePoints: 265,
        streakCount: 7,
      },
      {
        name: 'Vikram Deshmukh',
        email: 'vikram@kachrabazar.in',
        phone: '9826033002',
        passwordHash,
        role: 'citizen',
        ward: wMP._id,
        address: 'Plot 28, Zone-II MP Nagar, Bhopal',
        ecoBalance: 140,
        lifetimePoints: 140,
        streakCount: 4,
      },
      {
        name: 'Farha Siddiqui',
        email: 'farha@kachrabazar.in',
        phone: '9826033003',
        passwordHash,
        role: 'citizen',
        ward: wOld._id,
        address: '14 Moti Masjid Lane, Chowk Bazaar, Bhopal',
        ecoBalance: 95,
        lifetimePoints: 95,
        streakCount: 3,
      },
    ];

    const users = [];
    for (const userSpec of seedUsersSpec) {
      const doc = await User.findOneAndUpdate(
        { email: userSpec.email },
        { $setOnInsert: userSpec },
        { upsert: true, new: true }
      );
      users.push(doc);
    }

    const byEmail = Object.fromEntries(users.map((u) => [u.email, u]));
    const admin = byEmail['admin@kachrabazar.in'] || users[0];
    const worker1 = byEmail['worker1@kachrabazar.in'] || users[1];
    const worker2 = byEmail['worker2@kachrabazar.in'] || users[2];
    const worker3 = byEmail['worker3@kachrabazar.in'] || users[3];
    const citizen1 = byEmail['citizen@kachrabazar.in'] || users[4];
    const citizen2 = byEmail['vikram@kachrabazar.in'] || users[5];
    const citizen3 = byEmail['farha@kachrabazar.in'] || users[6];

    const existingVehicles = await Vehicle.countDocuments();
    if (existingVehicles > 0) {
      return { seeded: true };
    }

    const vehicles = await Vehicle.insertMany([
      {
        regNumber: 'MP-04-GB-1101',
        type: 'tipper_truck',
        ward: wArera._id,
        driver: worker1._id,
        status: 'on_route',
        capacityKg: 1800,
        currentLocation: { type: 'Point', coordinates: [77.4315, 23.2142] },
      },
      {
        regNumber: 'MP-04-GB-2204',
        type: 'compactor',
        ward: wMP._id,
        driver: worker2._id,
        status: 'idle',
        capacityKg: 3500,
        currentLocation: { type: 'Point', coordinates: [77.4352, 23.2328] },
      },
      {
        regNumber: 'MP-04-EC-3309',
        type: 'e_cart',
        ward: wKolar._id,
        driver: worker3._id,
        status: 'on_route',
        capacityKg: 650,
        currentLocation: { type: 'Point', coordinates: [77.4191, 23.1782] },
      },
      {
        regNumber: 'MP-04-MV-4412',
        type: 'mini_van',
        ward: wOld._id,
        driver: worker2._id,
        status: 'idle',
        capacityKg: 1200,
        currentLocation: { type: 'Point', coordinates: [77.4041, 23.2591] },
      },
    ]);

    const [veh1, veh2, veh3, veh4] = vehicles;

    // Create 14-day history of pickups across Bhopal wards
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const wasteTypes = ['wet', 'dry', 'recyclable', 'e-waste', 'hazardous'];
    const segResults = ['correct', 'correct', 'correct', 'partial', 'correct'];

    const historicalPickups = [];
    const wardCycle = [wArera, wMP, wKolar, wHabib, wShahpura, wTT, wBhel, wOld];
    const citizenCycle = [citizen1, citizen2, citizen3];

    for (let d = 13; d >= 1; d--) {
      const countForDay = d % 3 === 0 ? 3 : 2;
      for (let j = 0; j < countForDay; j++) {
        const w = wardCycle[(d + j) % wardCycle.length];
        const c = citizenCycle[(d + j) % citizenCycle.length];
        const wt = wasteTypes[(d + j) % wasteTypes.length];
        const seg = segResults[(d + j) % segResults.length];
        const pts = seg === 'correct' ? 20 : seg === 'partial' ? 10 : 0;
        const lngOffset = ((j + 1) * 0.0021) * (d % 2 === 0 ? 1 : -1);
        const latOffset = ((j + 1) * 0.0017) * (d % 3 === 0 ? -1 : 1);
        const created = new Date(now - d * dayMs + j * 3600 * 1000);

        historicalPickups.push({
          citizen: c._id,
          ward: w._id,
          wasteType: wt,
          address: `${10 + d + j} Sector Street, ${w.name.split('(')[0].trim()}, Bhopal`,
          location: {
            type: 'Point',
            coordinates: [
              Number((w.center.coordinates[0] + lngOffset).toFixed(5)),
              Number((w.center.coordinates[1] + latOffset).toFixed(5)),
            ],
          },
          slot: j % 2 === 0 ? '07:00 AM - 09:00 AM' : '09:00 AM - 11:00 AM',
          status: 'verified',
          assignedWorker: worker1._id,
          assignedVehicle: veh1._id,
          segregation: seg,
          pointsAwarded: pts,
          estimatedWeightKg: Number((2.5 + ((d + j) % 5) * 1.1).toFixed(1)),
          rating: 5,
          feedback: 'Prompt doorstep pickup and clean handling.',
          verifiedAt: created,
          createdAt: created,
          updatedAt: created,
        });
      }
    }

    // Active / today pickups for live demo workflows
    const activePickupsSeed = [
      {
        citizen: citizen1._id,
        ward: wArera._id,
        wasteType: 'recyclable',
        address: 'E-4/112 Arera Colony, Near 10 No. Market, Bhopal',
        location: { type: 'Point', coordinates: [77.4334, 23.2159] },
        slot: '07:00 AM - 09:00 AM',
        status: 'on_the_way',
        assignedWorker: worker1._id,
        assignedVehicle: veh1._id,
        estimatedWeightKg: 4.2,
      },
      {
        citizen: citizen1._id,
        ward: wArera._id,
        wasteType: 'wet',
        address: 'E-5/48 Arera Colony, Bittan Market Road, Bhopal',
        location: { type: 'Point', coordinates: [77.4368, 23.2181] },
        slot: '09:00 AM - 11:00 AM',
        status: 'assigned',
        assignedWorker: worker1._id,
        assignedVehicle: veh1._id,
        estimatedWeightKg: 3.1,
      },
      {
        citizen: citizen1._id,
        ward: wArera._id,
        wasteType: 'e-waste',
        address: 'E-3/89 Arera Colony, Near Habibganj Naka, Bhopal',
        location: { type: 'Point', coordinates: [77.4388, 23.2202] },
        slot: '04:00 PM - 06:00 PM',
        status: 'pending',
        estimatedWeightKg: 2.8,
      },
      {
        citizen: citizen2._id,
        ward: wMP._id,
        wasteType: 'dry',
        address: 'Plot 28, Zone-II MP Nagar, Near Sargam Cinema, Bhopal',
        location: { type: 'Point', coordinates: [77.4359, 23.2314] },
        slot: '09:00 AM - 11:00 AM',
        status: 'assigned',
        assignedWorker: worker2._id,
        assignedVehicle: veh2._id,
        estimatedWeightKg: 5.5,
      },
      {
        citizen: citizen3._id,
        ward: wOld._id,
        wasteType: 'wet',
        address: '14 Moti Masjid Lane, Chowk Bazaar, Bhopal',
        location: { type: 'Point', coordinates: [77.4028, 23.2584] },
        slot: '07:00 AM - 09:00 AM',
        status: 'pending',
        estimatedWeightKg: 3.8,
      },
    ];

    const insertedPickups = await PickupRequest.insertMany([
      ...historicalPickups,
      ...activePickupsSeed,
    ]);

    const todayStartIndex = historicalPickups.length;
    const p1 = insertedPickups[todayStartIndex];
    const p2 = insertedPickups[todayStartIndex + 1];
    const p4 = insertedPickups[todayStartIndex + 3];

    const route1 = await Route.create({
      name: 'Ward 45 Morning Segregated Loop',
      ward: wArera._id,
      vehicle: veh1._id,
      worker: worker1._id,
      status: 'in_progress',
      scheduledFor: new Date(),
      startedAt: new Date(now - 25 * 60 * 1000),
      stops: [
        {
          request: p1._id,
          location: p1.location,
          address: p1.address,
          order: 1,
          status: 'reached',
          reachedAt: new Date(now - 5 * 60 * 1000),
        },
        {
          request: p2._id,
          location: p2.location,
          address: p2.address,
          order: 2,
          status: 'pending',
        },
        {
          location: { type: 'Point', coordinates: [77.4395, 23.2194] },
          address: 'Bittan Market Secondary Compactor Point, Ward 45',
          order: 3,
          status: 'pending',
        },
      ],
    });

    const route2 = await Route.create({
      name: 'MP Nagar Zone II Commercial Sweep',
      ward: wMP._id,
      vehicle: veh2._id,
      worker: worker2._id,
      status: 'scheduled',
      scheduledFor: new Date(now + 2 * 3600 * 1000),
      stops: [
        {
          request: p4._id,
          location: p4.location,
          address: p4.address,
          order: 1,
          status: 'pending',
        },
        {
          location: { type: 'Point', coordinates: [77.4331, 23.2351] },
          address: 'DB Mall Rear Service Gate MRF Drop, MP Nagar',
          order: 2,
          status: 'pending',
        },
      ],
    });

    await PickupRequest.updateMany(
      { _id: { $in: [p1._id, p2._id] } },
      { $set: { route: route1._id } }
    );
    await PickupRequest.updateOne(
      { _id: p4._id },
      { $set: { route: route2._id } }
    );

    const dumps = await DumpReport.insertMany([
      {
        reporter: citizen1._id,
        ward: wArera._id,
        location: { type: 'Point', coordinates: [77.4301, 23.2128] },
        address: 'Behind 12 No. Bus Stop Nallah Culvert, Arera Colony',
        description:
          'Mixed construction debris and plastic bags accumulating near stormwater drain.',
        severity: 'high',
        status: 'open',
      },
      {
        reporter: citizen2._id,
        ward: wMP._id,
        location: { type: 'Point', coordinates: [77.4375, 23.2348] },
        address: 'Chetak Bridge Service Road Corner, MP Nagar Zone I',
        description:
          'Overflowing commercial packaging waste left overnight beside transformer.',
        severity: 'medium',
        status: 'assigned',
        assignedWorker: worker2._id,
      },
      {
        reporter: citizen3._id,
        ward: wKolar._id,
        location: { type: 'Point', coordinates: [77.4152, 23.1749] },
        address: 'Kolar Main Road Near Nayapura Crossing',
        description: 'Open roadside dumping of garden trimmings and dry waste.',
        severity: 'medium',
        status: 'assigned',
        assignedWorker: worker1._id,
      },
      {
        reporter: citizen1._id,
        ward: wShahpura._id,
        location: { type: 'Point', coordinates: [77.4264, 23.2031] },
        address: 'Shahpura Lake Walking Track South Gate',
        description: 'Weekend picnic litter and PET bottles near lake embankment.',
        severity: 'low',
        status: 'cleared',
        assignedWorker: worker1._id,
        clearedAt: new Date(now - 2 * dayMs),
        clearanceNotes: 'Cleared by Ward 45 tipper crew; 45kg recyclables sent to MRF.',
        bonusPointsCredited: true,
      },
      {
        reporter: citizen2._id,
        ward: wOld._id,
        location: { type: 'Point', coordinates: [77.4018, 23.2572] },
        address: 'Jumerati Gate Wholesale Lane Corner',
        description: 'Cardboard & vegetable market waste pile cleared before morning rush.',
        severity: 'high',
        status: 'cleared',
        assignedWorker: worker2._id,
        clearedAt: new Date(now - 4 * dayMs),
        clearanceNotes: 'Compostable organic fraction routed to Bhanpur bio-methanation plant.',
        bonusPointsCredited: true,
      },
      {
        reporter: citizen3._id,
        ward: wHabib._id,
        location: { type: 'Point', coordinates: [77.4426, 23.2261] },
        address: 'Rani Kamalapati West Approach Cul-de-sac',
        description: 'Unattended e-waste cables and thermocol crates near boundary wall.',
        severity: 'high',
        status: 'open',
      },
    ]);

    const rewards = await Reward.insertMany([
      {
        title: 'BMC Property & Water Tax Rebate (₹150)',
        description:
          'Instant ₹150 civic green rebate redeemable at Bhopal Municipal Corporation Ward Facilitation Counters.',
        category: 'utilities',
        pointsCost: 150,
        stock: 120,
        partnerName: 'Bhopal Municipal Corporation',
        isActive: true,
      },
      {
        title: 'Bhopal Vermicompost Urban Garden Bag (5 kg)',
        description:
          'Rich organic compost processed from segregated wet waste at BMC Bhanpur Compost Unit.',
        category: 'goods',
        pointsCost: 80,
        stock: 75,
        partnerName: 'BMC Bio-Compost Kendra',
        isActive: true,
      },
      {
        title: 'BCLL City Bus & Metro Feeder Day Pass',
        description:
          'Unlimited 48-hour green transit rides across Bhopal City Link buses.',
        category: 'vouchers',
        pointsCost: 60,
        stock: 200,
        partnerName: 'Bhopal City Link Ltd (BCLL)',
        isActive: true,
      },
      {
        title: 'Arera Organic Mandi Basket Voucher (₹100)',
        description:
          'Redeem on fresh seasonal produce from local Sehore & Bhopal organic farmers.',
        category: 'groceries',
        pointsCost: 100,
        stock: 60,
        partnerName: 'Madhya Pradesh Organic Mandi',
        isActive: true,
      },
      {
        title: 'Twin-Bin Segregation Starter Kit (Wet + Dry)',
        description:
          'Color-coded 20L durable household bins with QR ward tag for doorstep verification.',
        category: 'goods',
        pointsCost: 120,
        stock: 45,
        partnerName: 'Swachh Bhopal Circular Store',
        isActive: true,
      },
      {
        title: 'Solar Courtyard Lamp Subsidy Voucher (₹250)',
        description:
          'Discount voucher at MP Urja Vikas Nigam empanelled clean-energy stores in Bhopal.',
        category: 'utilities',
        pointsCost: 220,
        stock: 30,
        partnerName: 'MP Urja Vikas Partner Network',
        isActive: true,
      },
    ]);

    // Seed citizen1's eco-point ledger matching ecoBalance: 185, lifetimePoints: 265
    await Redemption.create({
      user: citizen1._id,
      reward: rewards[1]._id,
      pointsSpent: 80,
      couponCode: 'KB-BPL8041',
      status: 'fulfilled',
      fulfilledAt: new Date(now - 3 * dayMs),
    });

    await EcoPointTransaction.insertMany([
      {
        user: citizen1._id,
        type: 'earn',
        amount: 20,
        reason: 'Verified clean segregation (Recyclable pickup)',
        refModel: 'PickupRequest',
        refId: insertedPickups[0]._id,
        balanceAfter: 20,
        createdAt: new Date(now - 8 * dayMs),
      },
      {
        user: citizen1._id,
        type: 'earn',
        amount: 20,
        reason: 'Verified clean segregation (Wet pickup)',
        refModel: 'PickupRequest',
        refId: insertedPickups[3]._id,
        balanceAfter: 40,
        createdAt: new Date(now - 6 * dayMs),
      },
      {
        user: citizen1._id,
        type: 'bonus',
        amount: 30,
        reason: 'Verified dump hotspot cleared at Shahpura Lake',
        refModel: 'DumpReport',
        refId: dumps[3]._id,
        balanceAfter: 70,
        createdAt: new Date(now - 5 * dayMs),
      },
      {
        user: citizen1._id,
        type: 'bonus',
        amount: 195,
        reason: '7-day Bhopal Ward 45 Zero-Landfill Streak & Pilot Onboarding Bonus',
        balanceAfter: 265,
        createdAt: new Date(now - 4 * dayMs),
      },
      {
        user: citizen1._id,
        type: 'redeem',
        amount: 80,
        reason: 'Redeemed: Bhopal Vermicompost Urban Garden Bag (5 kg)',
        balanceAfter: 185,
        createdAt: new Date(now - 3 * dayMs),
      },
    ]);

    await Announcement.insertMany([
      {
        title: 'Ward 45 & 46 Zero-Landfill Plastic Drive This Sunday',
        body: 'Keep clean dry multi-layer plastics bundled separately. Double Eco-Points (+40 pts) will be awarded for verified recyclable pickups between 7 AM and 11 AM.',
        ward: wArera._id,
        priority: 'info',
        createdBy: admin._id,
      },
      {
        title: 'Bhanpur Bio-Methanation Wet Waste Schedule Update',
        body: 'Morning tipper trucks in all 8 pilot wards now accept kitchen wet waste strictly without polythene liners. Use newspaper or reusable bins for 100% segregation points.',
        ward: null,
        priority: 'warning',
        createdBy: admin._id,
      },
    ]);

    await IssueReport.create({
      reporter: worker1._id,
      ward: wArera._id,
      vehicle: veh1._id,
      route: route1._id,
      category: 'roadblock',
      description:
        'AMRUT water pipeline excavation near E-4 Link Culvert; using alternate lane via 10 No. Market.',
      status: 'investigating',
      adminNotes: 'Traffic ward supervisor notified; route detour logged.',
    });

    await Notification.insertMany([
      {
        user: citizen1._id,
        title: 'Collection Truck En Route',
        message: 'Tipper MP-04-GB-1101 has started Ward 45 Morning Segregated Loop.',
        type: 'vehicle_nearby',
      },
      {
        user: citizen1._id,
        title: 'Dump Hotspot Cleared (+30 Pts)',
        message: 'Your report near Shahpura Lake Walking Track was cleared and verified.',
        type: 'points',
      },
    ]);

    return { seeded: true };
  })();

  try {
    return await seedPromise;
  } finally {
    seedPromise = null;
  }
}
