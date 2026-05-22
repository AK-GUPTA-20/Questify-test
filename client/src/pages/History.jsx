import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Code2, Plane, BookOpen, CheckSquare, Trash2, Star, Clock, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession.js';
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx';
import { formatDistanceToNow } from 'date-fns';

const MODE_META = {
  codequest:   { label: 'CodeQuest',   icon: Code2,       accent: '--accent-codequest',   glow: '--glow-codequest' },
  tripflow:    { label: 'TripFlow',    icon: Plane,       accent: '--accent-tripflow',    glow: '--glow-tripflow' },
  learnsprint: { label: 'LearnSprint', icon: BookOpen,    accent: '--accent-learnsprint', glow: '--glow-learnsprint' },
  taskpilot:   { label: 'TaskPilot',   icon: CheckSquare, accent: '--accent-taskpilot',   glow: '--glow-taskpilot' },
};

const FILTERS = ['all', 'codequest', 'tripflow', 'learnsprint', 'taskpilot'];

const listVariants = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show:   { opacity: 1, y: 0,  scale: 1, transition: { duration: 0.4, ease: [0.22,1,0.36,1] } },
};

function HistoryCard({ session, onDelete, onToggleFavourite }) {
  const navigate = useNavigate();
  const meta = MODE_META[session.mode] || MODE_META.codequest;
  const Icon = meta.icon;
  const timeAgo = formatDistanceToNow(new Date(session.createdAt), { addSuffix: true });

  const goTo = () => navigate(`/${session.mode}?session=${session._id}`);

  return (
    <motion.div
      layout
      variants={itemVariants}
      exit={{ opacity: 0, scale: 0.95, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.3 }}
      className="glass rounded-2xl overflow-hidden relative"
      style={{ border: '1px solid var(--border-default)', borderLeft: `4px solid var(${meta.accent})` }}
    >
      {/* Mode badge + date */}
      <div className="flex items-center justify-between px-5 pt-4 pb-0">
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium"
          style={{ background: `var(${meta.glow})`, color: `var(${meta.accent})`, border: `1px solid var(${meta.accent})33` }}>
          <Icon size={11} />
          {meta.label}
        </div>
        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }} title={new Date(session.createdAt).toLocaleString()}>
          {timeAgo}
        </span>
      </div>

      {/* Content */}
      <div className="px-5 py-4 cursor-pointer" onClick={goTo}>
        <h3 className="font-syne font-bold text-sm mb-1 leading-snug" style={{ color: 'var(--text-primary)' }}>
          {session.title || 'Untitled Session'}
        </h3>
        {session.input && (
          <p className="text-xs leading-relaxed line-clamp-2" style={{
            color: 'var(--text-secondary)',
            fontFamily: session.mode === 'codequest' ? "'JetBrains Mono', monospace" : 'inherit',
          }}>
            {(() => {
              let input = session.input;
              if (typeof input === 'string') {
                try { input = JSON.parse(input); } catch (e) {}
              }
              if (typeof input === 'string') return input;
              return input?.problemStatement || input?.goal || input?.topic || input?.source || '';
            })()}
          </p>
        )}
      </div>

      {/* Tags + actions */}
      <div className="flex items-center justify-between px-5 pb-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          {session.tags?.slice(0,3).map((tag, i) => (
            <span key={i} className="text-[10px] px-2 py-0.5 rounded-full"
              style={{ background: `var(${meta.glow})`, color: `var(${meta.accent})` }}>
              {tag}
            </span>
          ))}
          {session.duration > 0 && (
            <span className="text-[10px] flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
              <Clock size={9} /> {Math.round(session.duration / 60)}m
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <motion.button
            onClick={goTo}
            className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' }}
            whileTap={{ scale: 0.9 }}
            title="Re-open"
          >
            <RefreshCw size={11} style={{ color: 'var(--text-secondary)' }} />
          </motion.button>
          <motion.button
            onClick={() => onToggleFavourite(session._id)}
            className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' }}
            whileTap={{ scale: 1.3 }}
            title="Favourite"
          >
            <Star size={11} style={{ color: session.isFavourite ? 'var(--accent-learnsprint)' : 'var(--text-muted)', fill: session.isFavourite ? 'var(--accent-learnsprint)' : 'none' }} />
          </motion.button>
          <motion.button
            onClick={() => onDelete(session._id)}
            className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
            style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}
            whileTap={{ scale: 0.9 }}
            title="Delete"
          >
            <Trash2 size={11} style={{ color: 'var(--color-danger)' }} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function History() {
  const { sessions, fetchSessions, deleteSession, toggleFavourite, isLoading } = useSession();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchSessions({ limit: 100 }); }, []);

  const filtered = sessions.filter(s => {
    const matchMode = filter === 'all' || s.mode === filter;
    const q = search.toLowerCase();
    const matchSearch = !q
      || s.title?.toLowerCase().includes(q)
      || (typeof s.input === 'string' && s.input.toLowerCase().includes(q))
      || (s.input?.problemStatement || '').toLowerCase().includes(q)
      || (s.input?.goal || '').toLowerCase().includes(q)
      || (s.input?.topic || '').toLowerCase().includes(q);
    return matchMode && matchSearch;
  });

  return (
    <div className="p-5 md:p-8 max-w-6xl mx-auto pt-24">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="font-syne font-black text-3xl mb-1" style={{ color: 'var(--text-primary)' }}>
          Session History
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {sessions.length} session{sessions.length !== 1 ? 's' : ''} saved
        </p>
      </motion.div>

      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-3 mb-6"
      >
        {/* Search */}
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            className="input-base pl-9 pr-8"
            placeholder="Search sessions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <AnimatePresence>
            {search && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)' }}
              >
                <X size={14} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Mode filter pills */}
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map(f => (
            <motion.button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer capitalize"
              style={{
                background: filter === f ? 'var(--accent-codequest)' : 'var(--bg-card)',
                color: filter === f ? 'var(--text-inverse)' : 'var(--text-secondary)',
                border: `1px solid ${filter === f ? 'transparent' : 'var(--border-default)'}`,
              }}
              whileTap={{ scale: 0.95 }}
            >
              {f === 'all' ? 'All modes' : MODE_META[f]?.label || f}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <LoadingSkeleton variant="session-card" count={6} />
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass rounded-2xl p-16 text-center"
          style={{ border: '1px solid var(--border-default)' }}
        >
          <div className="text-4xl mb-4">📭</div>
          <h3 className="font-syne font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>
            {search ? 'No matches found' : 'Your quest log is empty'}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {search ? 'Try a different search term.' : 'Start a session in any mode to see it here.'}
          </p>
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          variants={listVariants}
          initial="hidden"
          animate="show"
        >
          <AnimatePresence>
            {filtered.map(s => (
              <HistoryCard
                key={s._id}
                session={s}
                onDelete={deleteSession}
                onToggleFavourite={toggleFavourite}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
