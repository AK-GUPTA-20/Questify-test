import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Code2, Plane, BookOpen, CheckSquare, BarChart2, Zap, CheckCircle, Star, TrendingUp, ArrowRight } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import ActivityHeatmap from '../components/ui/ActivityHeatmap';
import AnimatedNumber from '../components/ui/AnimatedNumber';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import SessionCard from '../components/ui/SessionCard.jsx';
import { useAuthStore } from '../store/authStore.js';
import { useSession } from '../hooks/useSession.js';
import api from '../services/api.js';
import { toast } from 'react-hot-toast';

const MODES = [
  { key: 'codequest',   label: 'CodeQuest',   icon: Code2,       to: '/codequest',   accent: '--accent-codequest',   glow: '--glow-codequest',   tagline: 'DSA & coding challenges',  lastUsed: null },
  { key: 'tripflow',    label: 'TripFlow',    icon: Plane,       to: '/tripflow',    accent: '--accent-tripflow',    glow: '--glow-tripflow',    tagline: 'AI travel planner',        lastUsed: null },
  { key: 'learnsprint', label: 'LearnSprint', icon: BookOpen,    to: '/learnsprint', accent: '--accent-learnsprint', glow: '--glow-learnsprint', tagline: 'Learning roadmaps',       lastUsed: null },
  { key: 'taskpilot',   label: 'TaskPilot',   icon: CheckSquare, to: '/taskpilot',   accent: '--accent-taskpilot',   glow: '--glow-taskpilot',   tagline: 'Goal to task list',        lastUsed: null },
];

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

function getLevelTitle(level) {
  const titles = ['Newcomer', 'Apprentice', 'Explorer', 'Trailblazer', 'Expert', 'Master', 'Legend'];
  return titles[Math.min(level - 1, titles.length - 1)] || 'Legend';
}

/* ─── Stat Card ─────────────────────────────────────────────────────────── */
function StatCard({ label, value, icon: Icon, accent, glow, trend, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="glass rounded-2xl p-5 relative overflow-hidden"
      style={{ border: '1px solid var(--border-default)' }}
    >
      <div className="absolute inset-0 rounded-2xl" style={{ background: `var(${glow})`, opacity: 0.3 }} />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `var(${glow})`, border: `1px solid var(${accent})33` }}>
            <Icon size={15} style={{ color: `var(${accent})` }} />
          </div>
        </div>
        <div className="font-black text-3xl mb-1" style={{ color: 'var(--text-primary)', fontFamily: "'JetBrains Mono', monospace" }}>
          {inView ? <AnimatedNumber value={value || 0} /> : '0'}
        </div>
        {trend !== undefined && trend > 0 && (
          <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-success)' }}>
            <TrendingUp size={11} />
            <span>+{trend} this week</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ─── Mode Portal Card (With Border Tracing) ──────────────────────────────── */
function ModePortalCard({ mode, index, sessionCount }) {
  const Icon = mode.icon;
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.07, duration: 0.4 }}
      className="tracing-border-card rounded-2xl p-6 relative overflow-hidden cursor-pointer group"
      style={{
        '--accent-color': `var(${mode.accent})`,
        boxShadow: hovered ? `0 8px 40px var(${mode.glow})` : 'none',
        transform: hovered ? 'translateY(-2px)' : 'none',
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={() => navigate(mode.to)}
    >
      {/* Radial bg */}
      <div className="absolute inset-0 z-0" style={{
        background: `radial-gradient(circle at 50% 100%, var(${mode.glow}) 0%, transparent 70%)`,
        opacity: hovered ? 1 : 0.4, transition: 'opacity 0.3s ease'
      }} />

      <div className="relative z-10 flex flex-col h-full justify-between min-h-[160px]">
        <div>
          <motion.div
            className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
            style={{ background: `var(${mode.glow})`, border: `1px solid var(${mode.accent})33` }}
            animate={{ scale: hovered ? 1.05 : 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <Icon size={20} style={{ color: `var(${mode.accent})` }} />
          </motion.div>

          <h3 className="font-syne font-black text-base mb-1" style={{ color: 'var(--text-primary)' }}>
            {mode.label}
          </h3>
          <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>{mode.tagline}</p>
        </div>

        <div>
          {sessionCount > 0 && (
            <div className="text-[10px] mb-3 font-mono" style={{ color: 'var(--text-muted)' }}>
              {sessionCount} session{sessionCount !== 1 ? 's' : ''} total
            </div>
          )}

          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wide uppercase transition-all"
            style={{
              background: hovered ? `var(${mode.accent})` : 'var(--bg-elevated)',
              color: hovered ? 'var(--text-inverse)' : 'var(--text-primary)',
              border: `1px solid ${hovered ? 'transparent' : 'var(--border-default)'}`
            }}
          >
            Launch <ArrowRight size={10} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Dashboard ──────────────────────────────────────────────────────────── */
export default function Dashboard() {
  const { user } = useAuthStore();
  const { sessions, fetchSessions, deleteSession, toggleFavourite, isLoading } = useSession();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [replenishing, setReplenishing] = useState(false);

  useEffect(() => {
    fetchSessions({ limit: 4 });
    api.get('/api/user/stats')
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setStatsLoading(false));
  }, []);

  const replenishHintTokens = async () => {
    setReplenishing(true);
    try {
      const res = await api.patch('/api/user/hints/replenish');
      if (res.data.success) {
        setStats(prev => ({ ...prev, hintTokens: res.data.hintTokens }));
        toast.success('Replenished 3 hint tokens!');
      }
    } catch {
      toast.error('Failed to replenish hints');
    } finally {
      setReplenishing(false);
    }
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'there';

  const weeklyData = (stats?.weeklyActivity || Array(7).fill(0))
    .map((count, i) => ({ day: DAYS[i], sessions: count }));

  const activityLog = user?.activityLog
    ? Object.fromEntries(Object.entries(user.activityLog))
    : {};

  const modeSessionCounts = sessions.reduce((acc, s) => {
    acc[s.mode] = (acc[s.mode] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-5 md:p-8 max-w-7xl mx-auto pt-24 space-y-6">
      {/* ── Welcome banner ────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass rounded-2xl p-7 relative overflow-hidden"
        style={{ border: '1px solid var(--border-default)' }}
      >
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, var(--glow-codequest) 0%, transparent 60%, var(--glow-tripflow) 100%)' }} />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-syne font-black text-2xl md:text-3xl mb-1" style={{ color: 'var(--text-primary)' }}>
              {greeting}, <span style={{ color: 'var(--accent-codequest)' }}>{firstName}</span> 👋
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              {sessions.length > 0
                ? `You have ${sessions.length} session${sessions.length !== 1 ? 's' : ''} in your history. Keep the momentum going.`
                : 'Ready to start your first session? Pick a mode below.'}
            </p>
          </div>

        </div>
      </motion.div>

      {/* ── Stats row ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
          <LoadingSkeleton variant="stat-card" count={4} />
        ) : (
          <>
            <StatCard label="Total Sessions"   value={stats?.totalSessions}    icon={BarChart2}    accent="--accent-codequest"   glow="--glow-codequest"   trend={stats?.weeklyActivity?.reduce((a,b)=>a+b,0)} index={0} />
            <StatCard label="Problems Solved"  value={stats?.problemsSolved}   icon={Code2}        accent="--accent-codequest"   glow="--glow-codequest"   index={1} />
            <StatCard label="Tasks Completed"  value={stats?.tasksCompleted}   icon={CheckCircle}  accent="--accent-taskpilot"   glow="--glow-taskpilot"   index={2} />
            <StatCard label="Favourites"       value={stats?.favourites || sessions.filter(s=>s.isFavourite).length} icon={Star} accent="--accent-learnsprint" glow="--glow-learnsprint" index={3} />
          </>
        )}
      </div>

      {/* ── 4 Modes in 1 Row ─────────────────────────────────────────── */}
      <div>
        <h2 className="font-syne font-bold text-base mb-3" style={{ color: 'var(--text-primary)' }}>
          Launch a mode
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MODES.map((mode, i) => (
            <ModePortalCard key={mode.key} mode={mode} index={i} sessionCount={modeSessionCounts[mode.key] || 0} />
          ))}
        </div>
      </div>

      {/* ── Recent sessions + Gamification Bento Hub ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent sessions (Takes 2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-syne font-bold text-base" style={{ color: 'var(--text-primary)' }}>Recent Sessions</h2>
            <Link to="/history" className="text-xs font-semibold" style={{ color: 'var(--accent-codequest)' }}>
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isLoading ? (
              <LoadingSkeleton variant="session-card" count={4} />
            ) : sessions.length === 0 ? (
              <div className="md:col-span-2 glass rounded-2xl p-8 text-center" style={{ border: '1px solid var(--border-default)' }}>
                <Zap size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  No sessions yet — pick a mode to start!
                </p>
              </div>
            ) : (
              sessions.slice(0, 4).map((s, i) => (
                <SessionCard key={s._id} session={s} onDelete={deleteSession} onToggleFavourite={toggleFavourite} index={i} />
              ))
            )}
          </div>
        </div>

        {/* Gamification Bento Hub (Takes 1 col) */}
        <div className="space-y-4">
          <h2 className="font-syne font-bold text-base" style={{ color: 'var(--text-primary)' }}>Questify Academy</h2>
          
          {/* Level & XP Widget */}
          <div className="glass rounded-2xl p-5" style={{ border: '1px solid var(--border-default)' }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>Level {stats?.level || 1}</span>
            </div>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-2xl font-black font-mono">{stats?.xp?.toLocaleString() || 0}</span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>XP total</span>
            </div>
            {/* XP Progress Bar */}
            {(() => {
              const level = stats?.level || 1;
              const xp = stats?.xp || 0;
              const currentLvlXP = level * level * 100;
              const nextLvlXP = (level + 1) * (level + 1) * 100;
              const percent = Math.min(((xp - currentLvlXP) / (nextLvlXP - currentLvlXP)) * 100, 100);
              return (
                <div>
                  <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[var(--accent-codequest)] to-[var(--accent-tripflow)]" style={{ width: `${percent}%` }} />
                  </div>
                  <div className="flex justify-between text-[9px] mt-1.5 font-mono" style={{ color: 'var(--text-muted)' }}>
                    <span>{(nextLvlXP - xp).toLocaleString()} XP to Level {level + 1}</span>
                    <span>{Math.round(percent)}%</span>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Streaks & Hints Widget */}
          <div className="glass rounded-2xl p-5" style={{ border: '1px solid var(--border-default)' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <span className="text-lg">🔥</span>
                <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>Streak: {stats?.currentStreak || 0} Days</span>
              </div>
              <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>Best: {stats?.longestStreak || 0}d</span>
            </div>

            {/* 7 Day streak dots */}
            <div className="flex justify-between gap-1 mb-4">
              {['M','T','W','T','F','S','S'].map((day, i) => {
                const isActive = i < (stats?.currentStreak || 0) % 7 || (stats?.currentStreak || 0) >= 7;
                return (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold transition-all"
                      style={{
                        background: isActive ? 'var(--accent-codequest)' : 'var(--bg-elevated)',
                        color: isActive ? '#080C14' : 'var(--text-muted)',
                        border: `1px solid ${isActive ? 'var(--accent-codequest)' : 'var(--border-default)'}`,
                        boxShadow: isActive ? '0 0 10px var(--glow-codequest)' : 'none'
                      }}
                    >
                      {day}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="text-left">
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>HINT TOKENS</div>
                <div className="text-sm font-black font-mono" style={{ color: 'var(--accent-codequest)' }}>
                  {stats?.hintTokens !== undefined ? stats.hintTokens : 10} / 10
                </div>
              </div>
              {(stats?.hintTokens || 0) < 10 && (
                <button
                  onClick={replenishHintTokens}
                  disabled={replenishing}
                  className="text-[10px] font-bold px-2.5 py-1.5 rounded-lg cursor-pointer bg-[var(--bg-elevated)] border hover:bg-[var(--bg-card-hover)] transition-all"
                  style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                >
                  {replenishing ? '...' : '+3 hints'}
                </button>
              )}
            </div>
          </div>

          {/* Badges Mini Gallery */}
          <div className="glass rounded-2xl p-5" style={{ border: '1px solid var(--border-default)' }}>
            <h3 className="text-xs font-bold mb-3 font-syne" style={{ color: 'var(--text-primary)' }}>Earned Badges</h3>
            {stats?.badges && stats.badges.length > 0 ? (
              <div className="flex gap-2 flex-wrap">
                {stats.badges.map(b => {
                  let emoji = '🏆';
                  if (b.id === 'first_step') emoji = '🚀';
                  if (b.id === 'code_warrior') emoji = '💻';
                  if (b.id === 'traveler') emoji = '🗺️';
                  if (b.id === 'scholar') emoji = '📚';
                  if (b.id === 'executor') emoji = '⚡';
                  if (b.id === 'streak_3') emoji = '🔥';
                  if (b.id === 'xp_1000') emoji = '👑';
                  return (
                    <div key={b.id} className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer group relative transition-all hover:scale-110"
                      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--accent-codequest)30' }}
                      title={`${b.name} - Earned on ${new Date(b.earnedAt).toLocaleDateString()}`}
                    >
                      <span className="text-base">{emoji}</span>
                      <div className="absolute bottom-full mb-1 scale-0 group-hover:scale-100 transition-all origin-bottom bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[10px] p-2 rounded shadow-xl pointer-events-none whitespace-nowrap z-50">
                        <span className="font-bold block" style={{ color: 'var(--accent-codequest)' }}>{b.name}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>Earned: {new Date(b.earnedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                No badges earned yet. Complete sessions to unlock them!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Activity heatmap + weekly chart ──────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Heatmap */}
        <div className="lg:col-span-2 glass rounded-2xl p-6" style={{ border: '1px solid var(--border-default)' }}>
          <h2 className="font-syne font-bold text-base mb-4" style={{ color: 'var(--text-primary)' }}>
            Activity
          </h2>
          <ActivityHeatmap activityLog={activityLog} accent="codequest" />
        </div>

        {/* Weekly chart */}
        <div className="glass rounded-2xl p-6" style={{ border: '1px solid var(--border-default)' }}>
          <h2 className="font-syne font-bold text-base mb-4" style={{ color: 'var(--text-primary)' }}>
            This week
          </h2>
          {statsLoading ? (
            <LoadingSkeleton variant="generic" />
          ) : (
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={weeklyData} margin={{ top: 5, right: 5, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-codequest)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--accent-codequest)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 10,
                    color: 'var(--text-primary)',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sessions"
                  stroke="var(--accent-codequest)"
                  strokeWidth={2}
                  fill="url(#areaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
