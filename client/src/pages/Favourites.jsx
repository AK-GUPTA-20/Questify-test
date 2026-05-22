import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import SessionCard from '../components/ui/SessionCard.jsx';
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx';
import { useSession } from '../hooks/useSession.js';

export default function Favourites() {
  const { sessions, isLoading, fetchSessions, deleteSession, toggleFavourite } = useSession();

  useEffect(() => { fetchSessions({ isFavourite: true, limit: 50 }); }, []);

  const favourites = sessions.filter(s => s.isFavourite);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-syne text-3xl font-black text-white flex items-center gap-3">
          <Star className="text-amber" size={28} fill="currentColor" /> Favourites
        </h1>
        <p className="text-muted text-sm mt-1">Your pinned sessions</p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(3).fill(null).map((_, i) => <LoadingSkeleton key={i} variant="card" />)}
        </div>
      ) : favourites.length === 0 ? (
        <div className="text-center py-20">
          <Star size={40} className="text-muted mx-auto mb-4" />
          <p className="text-muted">No favourites yet. Star a session to pin it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favourites.map((s, i) => (
            <SessionCard key={s._id} session={s} onDelete={deleteSession} onToggleFavourite={toggleFavourite} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
