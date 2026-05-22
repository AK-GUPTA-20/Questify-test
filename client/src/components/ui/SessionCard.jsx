import { motion } from 'framer-motion';
import { ExternalLink, Star, Trash2, Code2, Plane, BookOpen, CheckSquare, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatRelativeTime } from '../../utils/formatters.js';
import toast from 'react-hot-toast';
import { sessionService } from '../../services/sessionService.js';

const MODE_META = {
  codequest:   { label: 'CodeQuest',   icon: Code2,       accent: '#6EE7B7', glow: 'rgba(110,231,183,0.12)' },
  tripflow:    { label: 'TripFlow',    icon: Plane,       accent: '#60A5FA', glow: 'rgba(96,165,250,0.12)' },
  learnsprint: { label: 'LearnSprint', icon: BookOpen,    accent: '#FBBF24', glow: 'rgba(251,191,36,0.12)' },
  taskpilot:   { label: 'TaskPilot',   icon: CheckSquare, accent: '#C084FC', glow: 'rgba(192,132,252,0.12)' },
};

/** Pull a readable summary string from the session.input object */
function getInputSummary(rawInput) {
  console.log("getInputSummary rawInput:", rawInput);
  if (!rawInput) return '';
  
  let input = rawInput;
  // If it's a string that looks like JSON, parse it
  if (typeof input === 'string' && input.trim().startsWith('{')) {
    try {
      input = JSON.parse(input);
    } catch (e) {
      console.error("Failed to parse JSON input summary:", e);
    }
  }
  
  if (typeof input === 'string') return input;

  let result = (
    input.problemStatement ||
    input.goal             ||
    input.topic            ||
    (input.source && input.destination ? `${input.source} → ${input.destination}` : null) ||
    input.description      ||
    input.query            ||
    ''
  );
  
  // fallback if somehow all above are falsy but it has properties, we don't want to return raw json object:
  if (!result && Object.keys(input).length > 0) {
    if (input.prompt) result = input.prompt;
    else if (input.message) result = input.message;
    // VERY fallback to avoid object object or stringified json appearing on screen
    else return "Session Detail";
  }

  return result;
}

export default function SessionCard({ session, onDelete, onToggleFavourite, index = 0 }) {
  const navigate = useNavigate();
  const meta = MODE_META[session.mode] || MODE_META.codequest;
  const Icon = meta.icon;
  const summary = getInputSummary(session.input);

  const handleReopen = () => navigate(`/${session.mode}?session=${session._id}`);

  const handleShare = async () => {
    try {
      const res = await sessionService.share(session._id);
      if (res.data?.shareToken) {
        const url = `${window.location.origin}/shared/${res.data.shareToken}`;
        await navigator.clipboard.writeText(url);
        toast.success('Share link copied to clipboard!');
      } else {
        toast.error('Failed to generate share link');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to share session');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      className="relative overflow-hidden rounded-2xl group"
      style={{
        background: 'var(--bg-card)',
        border: `1px solid var(--border-default)`,
        borderLeft: `3px solid ${meta.accent}`,
        boxShadow: `0 2px 12px rgba(0,0,0,0.3)`,
      }}
    >
      {/* Subtle mode glow */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: meta.glow, opacity: 0.5 }} />

      <div className="relative p-4 space-y-2.5">
        {/* Top row: badge + time */}
        <div className="flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: `${meta.accent}18`, color: meta.accent, border: `1px solid ${meta.accent}30` }}
          >
            <Icon size={10} />
            {meta.label}
          </div>
          <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
            {formatRelativeTime(session.createdAt)}
          </span>
        </div>

        {/* Title */}
        <h4 className="font-semibold text-sm leading-snug" style={{ color: 'var(--text-primary)', fontFamily: "'Syne', sans-serif" }}>
          {session.title || 'Untitled Session'}
        </h4>

        {/* Summary preview */}
        {summary && (
          <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
            {summary.length > 120 ? summary.slice(0, 120) + '…' : summary}
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-0.5">
          <button
            onClick={handleReopen}
            className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-all cursor-pointer"
            style={{
              background: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-default)',
            }}
          >
            <ExternalLink size={11} /> Re-open
          </button>

          <button
            onClick={() => onToggleFavourite?.(session._id)}
            className="p-1.5 rounded-lg transition-all cursor-pointer"
            style={{
              background: session.isFavourite ? '#FBBF2418' : 'var(--bg-elevated)',
              color: session.isFavourite ? '#FBBF24' : 'var(--text-muted)',
              border: `1px solid ${session.isFavourite ? '#FBBF2430' : 'var(--border-default)'}`,
            }}
            title={session.isFavourite ? 'Remove favourite' : 'Add favourite'}
          >
            <Star size={13} fill={session.isFavourite ? 'currentColor' : 'none'} />
          </button>

          <button
            onClick={handleShare}
            className="p-1.5 rounded-lg transition-all cursor-pointer"
            style={{
              background: 'var(--bg-elevated)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border-default)',
            }}
            title="Share session"
          >
            <Share2 size={13} />
          </button>

          <button
            onClick={() => onDelete?.(session._id)}
            className="p-1.5 rounded-lg transition-all cursor-pointer ml-auto"
            style={{
              background: 'rgba(248,113,113,0.06)',
              color: 'var(--color-danger)',
              border: '1px solid rgba(248,113,113,0.2)',
            }}
            title="Delete session"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
