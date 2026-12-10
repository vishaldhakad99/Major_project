import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { seedIfEmpty } from './seed/seedData.js';
import { initSocket } from './sockets/index.js';
import { startVehicleSimulator } from './services/simulator.js';

async function bootstrap() {
  await connectDB();
  const seedResult = await seedIfEmpty();
  if (seedResult?.seeded) {
    console.log('[Kachara Bazar] Seeded initial Bhopal pilot dataset.');
  }

  const httpServer = http.createServer(app);
  initSocket(httpServer);
  startVehicleSimulator();

  httpServer.listen(env.port, () => {
    console.log(
      `[Kachara Bazar] API & Socket server running on http://localhost:${env.port}`
    );
  });
}

bootstrap().catch((err) => {
  console.error('[Kachara Bazar] Startup failed:', err);
  process.exit(1);
});
