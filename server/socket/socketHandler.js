import jwt from 'jsonwebtoken';
import { orchestrate } from '../services/aiOrchestrator.js';

const activeSessions = new Map();

export const initSocket = (io) => {
  // Auth middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.cookie
      ?.split(';').find(c => c.trim().startsWith('token='))?.split('=')[1];

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.id;
      } catch (e) {
        // Allow unauthenticated sockets but mark them
        socket.userId = null;
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id} (user: ${socket.userId || 'anon'})`);

    // Join a session room
    socket.on('join_session', ({ sessionId }) => {
      if (sessionId) {
        socket.join(sessionId);
        activeSessions.set(socket.id, sessionId);
        socket.emit('joined', { sessionId });
      }
    });

    // Start AI phase streaming
    socket.on('start_phase', async (data) => {
      try {
        const { mode, phase, context, userInput, sessionId } = data;
        await orchestrate({
          mode,
          phase,
          context,
          userInput,
          socketId: socket.id,
          io,
        });
      } catch (err) {
        console.error('[Socket] start_phase error:', err.message);
        socket.emit('error', { message: err.message || 'AI processing failed.' });
      }
    });

    // Cleanup on disconnect
    socket.on('disconnect', () => {
      activeSessions.delete(socket.id);
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });
};
