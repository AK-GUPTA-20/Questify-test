import { useState, useCallback } from 'react';
import { sessionService } from '../services/sessionService.js';
import toast from 'react-hot-toast';

export function useSession() {
  const [sessions, setSessions] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const fetchSessions = useCallback(async (params = {}) => {
    setIsLoading(true);
    try {
      const res = await sessionService.getAll(params);
      setSessions(res.data.sessions);
      setTotal(res.data.total);
    } catch (err) {
      toast.error('Failed to load sessions');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteSession = useCallback(async (id) => {
    // Optimistic update
    setSessions(prev => prev.filter(s => s._id !== id));
    try {
      await sessionService.delete(id);
      toast.success('Session deleted');
    } catch {
      toast.error('Failed to delete session');
      fetchSessions();
    }
  }, [fetchSessions]);

  const toggleFavourite = useCallback(async (id) => {
    setSessions(prev => prev.map(s => s._id === id ? { ...s, isFavourite: !s.isFavourite } : s));
    try {
      await sessionService.toggleFavourite(id);
    } catch {
      setSessions(prev => prev.map(s => s._id === id ? { ...s, isFavourite: !s.isFavourite } : s));
    }
  }, []);

  return { sessions, total, isLoading, fetchSessions, deleteSession, toggleFavourite };
}
