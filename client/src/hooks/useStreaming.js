import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || window.location.origin;

let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  }
  return socket;
}

export function useStreaming({ onToken, onPhaseComplete, onSessionDone, onError, onDemoMode } = {}) {
  const socketRef = useRef(null);
  const handlersRef = useRef({ onToken, onPhaseComplete, onSessionDone, onError, onDemoMode });

  useEffect(() => {
    handlersRef.current = { onToken, onPhaseComplete, onSessionDone, onError, onDemoMode };
  });

  useEffect(() => {
    const s = getSocket();
    socketRef.current = s;

    const handleToken = (data) => handlersRef.current.onToken?.(data.text);
    const handlePhaseComplete = (data) => handlersRef.current.onPhaseComplete?.(data);
    const handleSessionDone = (data) => handlersRef.current.onSessionDone?.(data);
    const handleError = (data) => handlersRef.current.onError?.(data.message);
    const handleDemoMode = (data) => handlersRef.current.onDemoMode?.(data.message);

    s.on('token', handleToken);
    s.on('phase_complete', handlePhaseComplete);
    s.on('session_done', handleSessionDone);
    s.on('error', handleError);
    s.on('demo_mode', handleDemoMode);

    return () => {
      s.off('token', handleToken);
      s.off('phase_complete', handlePhaseComplete);
      s.off('session_done', handleSessionDone);
      s.off('error', handleError);
      s.off('demo_mode', handleDemoMode);
    };
  }, []);

  const joinSession = useCallback((sessionId) => {
    socketRef.current?.emit('join_session', { sessionId });
  }, []);

  const startPhase = useCallback((data) => {
    socketRef.current?.emit('start_phase', data);
  }, []);

  const isConnected = () => socketRef.current?.connected ?? false;

  return { joinSession, startPhase, isConnected, socket: socketRef };
}
