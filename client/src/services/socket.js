import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (socket) return socket;

  const explicitUrl = import.meta.env.VITE_SOCKET_URL;
  // On Vercel serverless deployments without an external socket server, avoid infinite reconnect loops
  const isVercelProd =
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('.vercel.app') &&
    !explicitUrl;

  if (isVercelProd) {
    return null;
  }

  const targetUrl =
    explicitUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000');

  socket = io(targetUrl, {
    withCredentials: true,
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 4,
    reconnectionDelay: 2500,
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
