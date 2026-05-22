import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Search, Flame, Award, ArrowLeft, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx';

export default function Leaderboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    api.get('/api/user/leaderboard')
      .then(res => {
        if (res.data.success) {
          setUsers(res.data.users);
        }
      })
      .catch(err => console.error('Failed to load leaderboard', err))
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const topThree = filteredUsers.slice(0, 3);
  const restUsers = filteredUsers.slice(3);

  // Podium sorting: [2nd, 1st, 3rd] for visual alignment
  const podiumOrder = [];
  if (topThree[1]) podiumOrder.push({ ...topThree[1], rank: 2 });
  if (topThree[0]) podiumOrder.push({ ...topThree[0], rank: 1 });
  if (topThree[2]) podiumOrder.push({ ...topThree[2], rank: 3 });

  return (
    <div className="p-5 md:p-8 max-w-5xl mx-auto pt-24 space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <motion.button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono border glass hover:bg-white/5 cursor-pointer mb-4"
            style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
            whileHover={{ x: -2, color: 'var(--text-primary)', borderColor: 'var(--accent-codequest)', boxShadow: '0 0 10px var(--glow-codequest)' }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft size={12} /> Back
          </motion.button>
          <h1 className="font-syne font-black text-3xl flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Trophy className="text-amber" size={28} /> Global Leaderboard
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Compete with users worldwide. Earn XP by completing tasks and challenges.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search questors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-base pl-10 w-full"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' }}
          />
        </div>
      </motion.div>

      {loading ? (
        <LoadingSkeleton variant="generic" count={4} />
      ) : filteredUsers.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center" style={{ border: '1px solid var(--border-default)' }}>
          <Trophy size={48} className="mx-auto mb-4 opacity-20" style={{ color: 'var(--text-muted)' }} />
          <h3 className="font-syne font-bold text-white text-lg mb-1">No Questors Found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No users match "{searchQuery}"</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Podium layout */}
          {podiumOrder.length > 0 && (
            <div className="grid grid-cols-3 gap-3 max-w-2xl mx-auto pt-8 items-end">
              {podiumOrder.map((user) => {
                const isFirst = user.rank === 1;
                const isSecond = user.rank === 2;
                const podiumColor = isFirst ? 'var(--accent-codequest)' : isSecond ? 'var(--accent-tripflow)' : 'var(--accent-learnsprint)';
                const glowColor = isFirst ? 'var(--glow-codequest)' : isSecond ? 'var(--glow-tripflow)' : 'var(--glow-learnsprint)';
                
                return (
                  <motion.div
                    key={user._id}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 15, delay: user.rank * 0.1 }}
                    className="flex flex-col items-center relative text-center"
                  >
                    {isFirst && (
                      <div className="absolute -top-7 text-2xl animate-bounce">👑</div>
                    )}
                    
                    {/* User profile initials/avatar bubble */}
                    <div className="relative mb-2">
                      <div
                        className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center font-syne font-black text-xl md:text-2xl shadow-xl transition-all"
                        style={{
                          background: user.avatarColor || '#6EE7B7',
                          color: '#080C14',
                          border: `3px solid ${podiumColor}`,
                          boxShadow: `0 0 20px ${glowColor}`,
                        }}
                      >
                        {user.avatar || user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                      <div
                        className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs"
                        style={{ background: podiumColor, color: '#080C14' }}
                      >
                        {user.rank}
                      </div>
                    </div>

                    <div className="px-1 max-w-full">
                      <h3 className="font-syne font-bold text-xs md:text-sm truncate text-white mb-0.5">{user.name}</h3>
                      <p className="text-[10px] font-mono truncate mb-1" style={{ color: 'var(--text-muted)' }}>@{user.username || 'user'}</p>
                      
                      {/* XP & Level Badge */}
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono"
                        style={{ background: `${podiumColor}15`, color: podiumColor, border: `1px solid ${podiumColor}30` }}>
                        Lvl {user.level || 1} • {user.xp?.toLocaleString()} XP
                      </div>
                    </div>

                    {/* Podium base block */}
                    <div
                      className="w-full mt-4 rounded-t-xl"
                      style={{
                        height: isFirst ? 80 : isSecond ? 60 : 45,
                        background: `linear-gradient(180deg, ${podiumColor}25, var(--bg-surface))`,
                        borderTop: `1px solid ${podiumColor}33`,
                      }}
                    />
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* List of remaining ranks */}
          {restUsers.length > 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="glass rounded-2xl overflow-hidden" 
              style={{ border: '1px solid var(--border-default)' }}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border-subtle)' }}>
                      <th className="p-4 text-xs font-bold text-muted font-mono w-16 text-center">Rank</th>
                      <th className="p-4 text-xs font-bold text-muted font-mono">User</th>
                      <th className="p-4 text-xs font-bold text-muted font-mono text-center">Level</th>
                      <th className="p-4 text-xs font-bold text-muted font-mono text-center">Streak</th>
                      <th className="p-4 text-xs font-bold text-muted font-mono">Badges</th>
                      <th className="p-4 text-xs font-bold text-muted font-mono text-right w-32">Total XP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {restUsers.map((user, index) => {
                      const rank = index + 4;
                      return (
                        <motion.tr
                          key={user._id}
                          whileHover={{ background: 'rgba(255,255,255,0.02)' }}
                          style={{ borderBottom: '1px solid var(--border-subtle)' }}
                        >
                          {/* Rank */}
                          <td className="p-4 text-center font-mono font-bold text-sm text-subtle">
                            #{rank}
                          </td>
                          
                          {/* Profile */}
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-9 h-9 rounded-lg flex items-center justify-center font-syne font-black text-xs"
                                style={{
                                  background: user.avatarColor || '#6EE7B7',
                                  color: '#080C14',
                                }}
                              >
                                {user.avatar || user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                              </div>
                              <div>
                                <div className="font-semibold text-sm text-white">{user.name}</div>
                                <div className="text-[10px] font-mono text-muted">@{user.username || 'user'}</div>
                              </div>
                            </div>
                          </td>

                          {/* Level */}
                          <td className="p-4 text-center">
                            <span className="px-2 py-0.5 rounded-full text-xs font-bold font-mono"
                              style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border-default)' }}>
                              {user.level || 1}
                            </span>
                          </td>

                          {/* Streak */}
                          <td className="p-4 text-center">
                            {user.stats?.longestStreak > 0 ? (
                              <div className="inline-flex items-center gap-0.5 text-xs text-amber font-mono font-bold">
                                <Flame size={12} fill="var(--color-warning)" />
                                {user.stats.longestStreak}d
                              </div>
                            ) : (
                              <span className="text-muted text-xs font-mono">—</span>
                            )}
                          </td>

                          {/* Badges */}
                          <td className="p-4">
                            <div className="flex gap-1 flex-wrap max-w-xs">
                              {user.badges && user.badges.slice(0, 4).map((badge) => {
                                let emoji = '🏆';
                                if (badge.id === 'first_step') emoji = '🚀';
                                if (badge.id === 'code_warrior') emoji = '💻';
                                if (badge.id === 'traveler') emoji = '🗺️';
                                if (badge.id === 'scholar') emoji = '📚';
                                if (badge.id === 'executor') emoji = '⚡';
                                if (badge.id === 'streak_3') emoji = '🔥';
                                if (badge.id === 'xp_1000') emoji = '👑';
                                return (
                                  <div
                                    key={badge.id}
                                    className="w-6 h-6 rounded bg-white/5 border border-white/10 flex items-center justify-center text-xs"
                                    title={badge.name}
                                  >
                                    {emoji}
                                  </div>
                                );
                              })}
                              {user.badges?.length > 4 && (
                                <div className="text-[9px] font-mono text-muted flex items-center px-1">
                                  +{user.badges.length - 4} more
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Total XP */}
                          <td className="p-4 text-right font-mono font-black text-sm text-white">
                            {user.xp?.toLocaleString()}
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
