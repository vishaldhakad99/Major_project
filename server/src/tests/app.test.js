import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-kachara-bazar-bhopal-12345';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const { default: app } = await import('../app.js');
const { connectDB, disconnectDB } = await import('../config/db.js');
const { seedIfEmpty } = await import('../seed/seedData.js');
const { User } = await import('../models/User.js');
const { Ward } = await import('../models/Ward.js');
const { Reward } = await import('../models/Reward.js');
const { EcoPointTransaction } = await import('../models/EcoPointTransaction.js');

let mongod;
let citizenToken;
let workerToken;
let adminToken;
let wardId;
let workerId;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  await seedIfEmpty();

  const ward = await Ward.findOne({ code: 'BPL-W45' });
  wardId = String(ward._id);

  const worker = await User.findOne({ email: 'worker1@kachrabazar.in' });
  workerId = String(worker._id);

  const loginCitizen = await request(app)
    .post('/api/auth/login')
    .send({ email: 'citizen@kachrabazar.in', password: 'Demo@1234' });
  citizenToken = loginCitizen.body.token;

  const loginWorker = await request(app)
    .post('/api/auth/login')
    .send({ email: 'worker1@kachrabazar.in', password: 'Demo@1234' });
  workerToken = loginWorker.body.token;

  const loginAdmin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@kachrabazar.in', password: 'Demo@1234' });
  adminToken = loginAdmin.body.token;
});

afterAll(async () => {
  await disconnectDB();
  if (mongod) {
    await mongod.stop();
  }
});

describe('Kachara Bazar API Integration Suite', () => {
  test('GET /api/health returns ok and connected DB state', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.dbState).toBe('connected');
    expect(res.body.city).toBe('Bhopal');
  });

  test('CORS allowlist allows configured origin and blocks unknown origin', async () => {
    const allowed = await request(app)
      .get('/api/public/stats')
      .set('Origin', 'http://localhost:5173');
    expect(allowed.status).toBe(200);
    expect(allowed.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173'
    );

    const blocked = await request(app)
      .get('/api/public/stats')
      .set('Origin', 'https://evil.example.com');
    expect(blocked.status).toBe(403);
  });

  test('Auth RBAC prevents role escalation on signup and restricts admin routes', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Meera Joshi',
      email: 'meera.test@kachrabazar.in',
      password: 'Password@123',
      role: 'admin',
      ward: wardId,
    });
    expect(reg.status).toBe(201);
    expect(reg.body.user.role).toBe('citizen');

    const denied = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(denied.status).toBe(403);

    const adminAllowed = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminAllowed.status).toBe(200);
    expect(adminAllowed.body.kpis).toBeDefined();
  });

  test('NoSQL $-operator sanitization blocks operator injection in login/query', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: { $ne: null },
        password: { $ne: '' },
      });
    expect(res.status).toBe(400);
  });

  test('Pickup flow: schedule -> assign -> verify (+20 pts) -> block double-verify -> rate (+5 pts)', async () => {
    const beforeUser = await User.findOne({ email: 'citizen@kachrabazar.in' });
    const startBalance = beforeUser.ecoBalance;

    // 1. Schedule pickup
    const createRes = await request(app)
      .post('/api/pickups')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        wasteType: 'recyclable',
        ward: wardId,
        address: 'E-4/112 Arera Colony, Bhopal',
        slot: '07:00 AM - 09:00 AM',
        location: { type: 'Point', coordinates: [77.434, 23.215] },
      });
    expect(createRes.status).toBe(201);
    const pickupId = createRes.body.pickup._id;

    // 2. Admin assigns worker
    const assignRes = await request(app)
      .patch(`/api/pickups/${pickupId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assignedWorker: workerId });
    expect(assignRes.status).toBe(200);
    expect(assignRes.body.pickup.status).toBe('assigned');

    // 3. Worker verifies clean segregation (+20 pts)
    const verifyRes = await request(app)
      .patch(`/api/pickups/${pickupId}/verify`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ segregation: 'correct' });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.pointsAwarded).toBe(20);
    expect(verifyRes.body.pickup.status).toBe('verified');

    // 4. Double-verify protection
    const doubleVerifyRes = await request(app)
      .patch(`/api/pickups/${pickupId}/verify`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ segregation: 'correct' });
    expect(doubleVerifyRes.status).toBe(409);

    // 5. Citizen rates pickup (+5 bonus pts)
    const rateRes = await request(app)
      .post(`/api/pickups/${pickupId}/rate`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ rating: 5, feedback: 'Very clean service' });
    expect(rateRes.status).toBe(200);
    expect(rateRes.body.bonusAwarded).toBe(5);

    const afterUser = await User.findOne({ email: 'citizen@kachrabazar.in' });
    expect(afterUser.ecoBalance).toBe(startBalance + 25);
  });

  test('Dump hotspot report -> clear (+30 bonus pts) -> block double-clear', async () => {
    const beforeUser = await User.findOne({ email: 'citizen@kachrabazar.in' });
    const startBalance = beforeUser.ecoBalance;

    const createDump = await request(app)
      .post('/api/dumps')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        ward: wardId,
        address: '10 No. Market Rear Lane, Bhopal',
        description: 'Uncollected plastic sack pile near footpath',
        severity: 'high',
        location: { type: 'Point', coordinates: [77.433, 23.216] },
      });
    expect(createDump.status).toBe(201);
    const dumpId = createDump.body.dump._id;

    const assignDump = await request(app)
      .patch(`/api/dumps/${dumpId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assignedWorker: workerId });
    expect(assignDump.status).toBe(200);

    const clearDump = await request(app)
      .patch(`/api/dumps/${dumpId}/clear`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ clearanceNotes: 'Cleared with tipper crew' });
    expect(clearDump.status).toBe(200);
    expect(clearDump.body.bonusAwarded).toBe(30);

    const doubleClear = await request(app)
      .patch(`/api/dumps/${dumpId}/clear`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({ clearanceNotes: 'Attempt duplicate clear' });
    expect(doubleClear.status).toBe(409);

    const afterUser = await User.findOne({ email: 'citizen@kachrabazar.in' });
    expect(afterUser.ecoBalance).toBe(startBalance + 30);
  });

  test('Rewards redemption atomically decrements stock & balance and rolls back on insufficient points', async () => {
    const reward = await Reward.findOne({ pointsCost: 60 });
    const initialStock = reward.stock;

    const citizen = await User.findOne({ email: 'citizen@kachrabazar.in' });
    const initialBalance = citizen.ecoBalance;

    const redeemRes = await request(app)
      .post(`/api/rewards/${reward._id}/redeem`)
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(redeemRes.status).toBe(201);
    expect(redeemRes.body.redemption.couponCode).toMatch(/^KB-/);
    expect(redeemRes.body.ecoBalance).toBe(initialBalance - 60);

    const updatedReward = await Reward.findById(reward._id);
    expect(updatedReward.stock).toBe(initialStock - 1);

    // Try redeeming an expensive reward with insufficient balance (Meera has 0 pts)
    const meeraLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'meera.test@kachrabazar.in', password: 'Password@123' });

    const failRedeem = await request(app)
      .post(`/api/rewards/${reward._id}/redeem`)
      .set('Authorization', `Bearer ${meeraLogin.body.token}`);
    expect(failRedeem.status).toBe(400);

    // Ensure stock was rolled back and stayed at initialStock - 1
    const afterFailReward = await Reward.findById(reward._id);
    expect(afterFailReward.stock).toBe(initialStock - 1);

    const txCount = await EcoPointTransaction.countDocuments({
      user: citizen._id,
    });
    expect(txCount).toBeGreaterThan(0);
  });

  test('Invalid ObjectIds return 400 and pickup cancellation enforces ownership', async () => {
    const invalidRes = await request(app)
      .get('/api/pickups/not-a-valid-object-id')
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(invalidRes.status).toBe(400);

    const badWardRes = await request(app)
      .post('/api/pickups')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        wasteType: 'dry',
        ward: 'invalid-ward',
        address: 'E-2/18 Arera Colony, Bhopal',
        slot: '07:00 AM - 09:00 AM',
      });
    expect(badWardRes.status).toBe(400);

    const created = await request(app)
      .post('/api/pickups')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        wasteType: 'dry',
        ward: wardId,
        address: 'E-2/18 Arera Colony, Bhopal',
        slot: '07:00 AM - 09:00 AM',
      });
    expect(created.status).toBe(201);

    const cancelForbidden = await request(app)
      .patch(`/api/pickups/${created.body.pickup._id}/cancel`)
      .set('Authorization', `Bearer ${workerToken}`);
    expect(cancelForbidden.status).toBe(403);

    const cancelOk = await request(app)
      .patch(`/api/pickups/${created.body.pickup._id}/cancel`)
      .set('Authorization', `Bearer ${citizenToken}`);
    expect(cancelOk.status).toBe(200);
    expect(cancelOk.body.pickup.status).toBe('cancelled');
  });
});
