import { Server } from 'socket.io';
import { env } from '../config/env.js';

let ioInstance = null;

export function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: (origin, cb) => {
        if (!origin || env.clientOrigins.includes(origin)) {
          return cb(null, true);
        }
        return cb(new Error('Not allowed by CORS'));
      },
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join:ward', (wardId) => {
      if (typeof wardId === 'string' && wardId.trim()) {
        socket.join(`ward:${wardId.trim()}`);
      }
    });

    socket.on('leave:ward', (wardId) => {
      if (typeof wardId === 'string' && wardId.trim()) {
        socket.leave(`ward:${wardId.trim()}`);
      }
    });

    socket.on('join:user', (userId) => {
      if (typeof userId === 'string' && userId.trim()) {
        socket.join(`user:${userId.trim()}`);
      }
    });

    socket.on('worker:telemetry', (payload) => {
      if (payload?.wardId && Array.isArray(payload?.coordinates)) {
        ioInstance.to(`ward:${payload.wardId}`).emit('vehicle:telemetry', {
          ...payload,
          at: new Date().toISOString(),
        });
      }
    });
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitVehicleTelemetry(wardId, payload) {
  if (!ioInstance || !wardId) return;
  ioInstance.to(`ward:${String(wardId)}`).emit('vehicle:telemetry', payload);
  ioInstance.to('ward:all').emit('vehicle:telemetry', payload);
}

export function emitProximityAlert(wardId, userId, payload) {
  if (!ioInstance) return;
  if (userId) {
    ioInstance.to(`user:${String(userId)}`).emit('truck:nearby', payload);
  }
  if (wardId) {
    ioInstance.to(`ward:${String(wardId)}`).emit('truck:nearby', payload);
  }
}

export function emitAnnouncement(wardId, announcement) {
  if (!ioInstance) return;
  if (wardId) {
    ioInstance.to(`ward:${String(wardId)}`).emit('announcement:new', announcement);
  } else {
    ioInstance.emit('announcement:new', announcement);
  }
}
