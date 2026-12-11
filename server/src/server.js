import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedIfEmpty } from './seed/seedData.js';
import { initSocket } from './sockets/index.js';
import { startVehicleSimulator, stopVehicleSimulator } from './services/simulator.js';

async function bootstrap() {
  await connectDB();
  const seedResult = await seedIfEmpty();
  if (seedResult?.seeded) {
    console.log('[Kachara Bazar] Seeded initial Bhopal pilot dataset.');
  }

  const httpServer = http.createServer(app);
  const io = initSocket(httpServer);
  startVehicleSimulator();

  httpServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[Kachara Bazar] Port ${env.port} is already in use. Stop the existing process or set a different PORT in server/.env.`
      );
      stopVehicleSimulator();
      process.exit(1);
    }
    throw err;
  });

  httpServer.listen(env.port, () => {
    console.log(
      `[Kachara Bazar] API & Socket server running on http://localhost:${env.port}`
    );
  });

  let shuttingDown = false;
  const shutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    stopVehicleSimulator();
    io?.close();
    httpServer.close(async () => {
      await disconnectDB().catch(() => {});
      if (signal === 'SIGUSR2') {
        process.kill(process.pid, 'SIGUSR2');
      } else {
        process.exit(0);
      }
    });
    setTimeout(() => process.exit(0), 3000).unref();
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGUSR2', () => shutdown('SIGUSR2'));
}

bootstrap().catch((err) => {
  console.error('[Kachara Bazar] Startup failed:', err);
  process.exit(1);
});
