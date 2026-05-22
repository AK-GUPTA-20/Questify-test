import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Settings, Shield, Camera, Zap, Lock } from 'lucide-react';
import { useAuthStore } from '../store/authStore.js';
import useThemeStore from '../store/themeStore.js';
import api from '../services/api.js';
import { toast } from 'react-hot-toast';

const AVATAR_COLORS = ['#6EE7B7','#60A5FA','#F59E0B','#C084FC','#F87171','#34D399','#818CF8','#FB923C'];

const XP_PER_LEVEL = (level) => level * level * 100;

const POSSIBLE_BADGES = [
  { id: 'first_step', name: 'First Step', description: 'Completed your first learning or coding session!', emoji: '🚀' },
  { id: 'code_warrior', name: 'Algorithm Ace', description: 'Completed 5 CodeQuest challenges!', emoji: '💻' },
  { id: 'traveler', name: 'Wanderlust', description: 'Created 3 TripFlow travel plans!', emoji: '🗺️' },
  { id: 'scholar', name: 'Sprint King', description: 'Finished 3 LearnSprint roadmaps!', emoji: '📚' },
  { id: 'executor', name: 'Task Pilot', description: 'Successfully ran 5 TaskPilot projects!', emoji: '⚡' },
  { id: 'streak_3', name: 'Streak Star', description: 'Maintained an active learning streak of 3 days!', emoji: '🔥' },
  { id: 'xp_1000', name: 'Elite Questor', description: 'Earned a total of 1,000 XP!', emoji: '👑' },
];

function XPBar({ xp = 0, level = 1 }) {
  const current = XP_PER_LEVEL(level);
  const next    = XP_PER_LEVEL(level + 1);
  const progress = Math.min(((xp - current) / (next - current)) * 100, 100);
  const levelLabels = ['Newcomer','Apprentice','Explorer','Trailblazer','Expert','Master','Legend'];
  const levelLabel = levelLabels[Math.min(level - 1, levelLabels.length - 1)] || 'Legend';

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold" style={{ color: 'var(--accent-codequest)', fontFamily: "'Syne', sans-serif" }}>
          Level {level} — {levelLabel}
        </span>
        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
          {xp.toLocaleString()} XP
        </span>
      </div>
      <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-elevated)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'linear-gradient(90deg, var(--accent-codequest), var(--accent-tripflow))' }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        />
      </div>
      <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
        {(next - xp).toLocaleString()} XP to Level {level + 1}
      </p>
    </div>
  );
}

export default function Profile() {
  const { user, setUser } = useAuthStore();
  const { setTheme } = useThemeStore();
  const [form, setForm] = useState({ name: '', bio: '', preferredLanguage: '', timezone: '' });
  const [settingsForm, setSettingsForm] = useState({
    theme: 'dark',
    editorFontSize: 14,
    editorTabSize: 2,
    streamingSpeed: 'normal',
    soundEnabled: true,
    emailNotifications: true,
    showHintWarning: true,
  });
  const [selectedColor, setSelectedColor] = useState('');
  const [saving, setSaving] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [deleteText, setDeleteText] = useState('');
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'badges' | 'settings' | 'danger'

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
        preferredLanguage: user.preferredLanguage || 'javascript',
        timezone: user.timezone || 'Asia/Kolkata',
      });
      setSelectedColor(user.avatarColor || AVATAR_COLORS[0]);
      if (user.settings) {
        setSettingsForm({
          theme: user.settings.theme || 'dark',
          editorFontSize: user.settings.editorFontSize || 14,
          editorTabSize: user.settings.editorTabSize || 2,
          streamingSpeed: user.settings.streamingSpeed || 'normal',
          soundEnabled: user.settings.soundEnabled ?? true,
          emailNotifications: user.settings.emailNotifications ?? true,
          showHintWarning: user.settings.showHintWarning ?? true,
        });
      }
    }
  }, [user]);

  const save = async () => {
    setSaving(true);
    try {
      const r = await api.patch('/api/user/profile', { ...form, avatarColor: selectedColor });
      setUser?.(r.data.user);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      const r = await api.patch('/api/user/profile', { settings: settingsForm });
      setUser?.(r.data.user);
      if (settingsForm.theme) {
        setTheme(settingsForm.theme);
      }
      toast.success('Preferences updated!');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const initials = (user?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const TABS = [
    { id: 'profile',  label: 'Profile',  icon: User },
    { id: 'badges',   label: 'Badges',   icon: Zap },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'danger',   label: 'Danger Zone', icon: Shield },
  ];

  return (
    <div className="p-5 md:p-8 max-w-5xl mx-auto pt-24">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-syne font-black text-3xl" style={{ color: 'var(--text-primary)' }}>Profile</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Manage your identity and preferences</p>
      </motion.div>

      <div className="grid md:grid-cols-[280px_1fr] gap-6">
        {/* Left: avatar + stats */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          {/* Avatar card */}
          <div className="glass rounded-2xl p-6 text-center" style={{ border: '1px solid var(--border-default)' }}>
            {/* Avatar with spinning ring */}
            <div className="relative inline-block mb-4">
              <div
                className="avatar-ring-spin absolute inset-0 rounded-full"
                style={{
                  border: '2px dashed var(--accent-codequest)',
                  margin: -6,
                  borderRadius: '50%',
                  opacity: 0.4,
                }}
              />
              <div
                className="w-24 h-24 rounded-full flex items-center justify-center font-syne font-black text-2xl"
                style={{
                  background: selectedColor,
                  color: '#080C14',
                  transition: 'background 0.3s ease',
                  boxShadow: `0 0 0 4px ${selectedColor}33`,
                }}
              >
                {initials}
              </div>
              <div
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                style={{ background: 'var(--bg-elevated)', border: '2px solid var(--bg-base)' }}
              >
                <Camera size={12} style={{ color: 'var(--text-secondary)' }} />
              </div>
            </div>

            <h2 className="font-syne font-bold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>
              {user?.name}
            </h2>
            <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>
              {user?.email}
            </p>

            {/* XP Bar */}
            <XPBar xp={user?.xp || 0} level={user?.level || 1} />

            {/* Color picker */}
            <div className="mt-5">
              <p className="text-[10px] font-medium mb-2 text-left" style={{ color: 'var(--text-muted)' }}>
                AVATAR COLOR
              </p>
              <div className="flex gap-2 flex-wrap">
                {AVATAR_COLORS.map(c => (
                  <motion.button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className="w-7 h-7 rounded-lg cursor-pointer relative"
                    style={{ background: c, border: selectedColor === c ? `3px solid var(--text-primary)` : '2px solid transparent' }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {selectedColor === c && (
                      <span className="absolute inset-0 flex items-center justify-center text-[8px] font-black"
                        style={{ color: '#080C14' }}>✓</span>
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick stats */}
          <div className="glass rounded-2xl p-5" style={{ border: '1px solid var(--border-default)' }}>
            <h3 className="font-syne font-bold text-xs uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>Stats</h3>
            {[
              { label: 'Total Sessions',  value: user?.stats?.totalSessions || 0 },
              { label: 'Problems Solved', value: user?.stats?.problemsSolved || 0 },
              { label: 'Tasks Done',      value: user?.stats?.tasksCompleted || 0 },
              { label: 'Hint Tokens',     value: user?.hintTokens || 0 },
            ].map((s, i) => (
              <div key={i} className="flex items-center justify-between py-1.5"
                style={{ borderBottom: i < 3 ? '1px solid var(--border-subtle)' : 'none' }}>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                <span className="text-xs font-bold font-mono" style={{ color: 'var(--accent-codequest)' }}>{s.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right: tabs */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
          {/* Tab bar */}
          <div className="flex gap-1 mb-5 p-1 rounded-xl" style={{ background: 'var(--bg-surface)', width: 'fit-content' }}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all"
                style={{
                  background: activeTab === tab.id ? 'var(--bg-elevated)' : 'transparent',
                  color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
                  border: 'none',
                  boxShadow: activeTab === tab.id ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                <tab.icon size={13} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'profile' && (
            <div className="glass rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border-default)' }}>
              <h3 className="font-syne font-bold" style={{ color: 'var(--text-primary)' }}>Personal Information</h3>

              {[
                { label: 'Full Name', key: 'name', type: 'text' },
                { label: 'Bio', key: 'bio', type: 'textarea' },
                { label: 'Preferred Language', key: 'preferredLanguage', type: 'text' },
                { label: 'Timezone', key: 'timezone', type: 'text' },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                    {label}
                  </label>
                  {type === 'textarea' ? (
                    <textarea
                      className="input-base resize-none"
                      rows={3}
                      value={form[key]}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    />
                  ) : (
                    <input
                      type="text"
                      className="input-base"
                      value={form[key]}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    />
                  )}
                </div>
              ))}

              <motion.button
                onClick={save}
                disabled={saving}
                className="btn btn-primary"
                whileTap={{ scale: 0.97 }}
              >
                {saving ? 'Saving...' : 'Save changes'}
              </motion.button>
            </div>
          )}

          {activeTab === 'badges' && (
            <div className="glass rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border-default)' }}>
              <div>
                <h3 className="font-syne font-bold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>Achievement Badges</h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Unlock badges by completing challenges across different modes</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {POSSIBLE_BADGES.map(badge => {
                  const earned = user?.badges?.find(b => b.id === badge.id);
                  return (
                    <div
                      key={badge.id}
                      className="glass p-4 rounded-xl flex items-start gap-4 transition-all hover:scale-[1.02]"
                      style={{
                        border: earned ? '1px solid var(--accent-codequest)30' : '1px solid var(--border-default)',
                        background: earned ? 'var(--glow-codequest)05' : 'var(--bg-card)',
                      }}
                    >
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl relative"
                        style={{
                          background: earned ? 'var(--glow-codequest)' : 'var(--bg-elevated)',
                          border: earned ? '1px solid var(--accent-codequest)40' : '1px solid var(--border-default)',
                        }}
                      >
                        <span className={earned ? '' : 'filter grayscale'}>{badge.emoji}</span>
                        {!earned && (
                          <div className="absolute -bottom-1 -right-1 bg-[var(--bg-base)] rounded-full p-0.5 border border-[var(--border-default)]">
                            <Lock size={10} style={{ color: 'var(--text-muted)' }} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-syne font-bold text-sm" style={{ color: earned ? 'var(--accent-codequest)' : 'var(--text-primary)' }}>
                            {badge.name}
                          </span>
                          {earned && (
                            <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-codequest)15', color: 'var(--accent-codequest)' }}>
                              Earned
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] mt-1" style={{ color: 'var(--text-secondary)' }}>
                          {badge.description}
                        </p>
                        {earned && (
                          <p className="text-[9px] font-mono mt-2" style={{ color: 'var(--text-muted)' }}>
                            Earned on: {new Date(earned.earnedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="glass rounded-2xl p-6 space-y-6" style={{ border: '1px solid var(--border-default)' }}>
              <div>
                <h3 className="font-syne font-bold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>Preferences & Config</h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Configure global themes and editor properties</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Theme</label>
                  <select
                    className="input-base bg-[var(--bg-elevated)]"
                    value={settingsForm.theme}
                    onChange={e => setSettingsForm(s => ({ ...s, theme: e.target.value }))}
                  >
                    <option value="dark">Dark Theme</option>
                    <option value="light">Light Theme</option>
                    <option value="darker">Darker Theme</option>
                    <option value="midnight">Midnight Black</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Streaming Response Speed</label>
                  <select
                    className="input-base bg-[var(--bg-elevated)]"
                    value={settingsForm.streamingSpeed}
                    onChange={e => setSettingsForm(s => ({ ...s, streamingSpeed: e.target.value }))}
                  >
                    <option value="slow">Slow</option>
                    <option value="normal">Normal</option>
                    <option value="fast">Fast</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Editor Font Size (px)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="10"
                      max="22"
                      className="w-full accent-[var(--accent-codequest)]"
                      value={settingsForm.editorFontSize}
                      onChange={e => setSettingsForm(s => ({ ...s, editorFontSize: parseInt(e.target.value) }))}
                    />
                    <span className="text-sm font-mono font-bold w-8">{settingsForm.editorFontSize}px</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Editor Tab Size</label>
                  <select
                    className="input-base bg-[var(--bg-elevated)]"
                    value={settingsForm.editorTabSize}
                    onChange={e => setSettingsForm(s => ({ ...s, editorTabSize: parseInt(e.target.value) }))}
                  >
                    <option value={2}>2 Spaces</option>
                    <option value={4}>4 Spaces</option>
                  </select>
                </div>
              </div>

              {/* Toggle switches */}
              <div className="space-y-4 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                {[
                  { label: 'Email notifications', key: 'emailNotifications' },
                  { label: 'Sound effects & audio cues', key: 'soundEnabled' },
                  { label: 'Show hint warning confirmation dialogs', key: 'showHintWarning' },
                ].map(({ label, key }) => (
                  <div key={key} className="flex items-center justify-between py-2">
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</span>
                    <button
                      onClick={() => setSettingsForm(s => ({ ...s, [key]: !s[key] }))}
                      className="w-10 h-5 rounded-full relative cursor-pointer transition-colors duration-200"
                      style={{
                        background: settingsForm[key] ? 'var(--accent-codequest)' : 'var(--bg-elevated)',
                        border: '1px solid var(--border-default)',
                      }}
                    >
                      <div
                        className="absolute top-0.5 rounded-full w-4 h-4 transition-all"
                        style={{
                          background: 'white',
                          left: settingsForm[key] ? 'calc(100% - 18px)' : '2px',
                        }}
                      />
                    </button>
                  </div>
                ))}
              </div>

              <motion.button
                onClick={saveSettings}
                disabled={savingSettings}
                className="btn btn-primary"
                whileTap={{ scale: 0.97 }}
              >
                {savingSettings ? 'Saving...' : 'Save preferences'}
              </motion.button>
            </div>
          )}

          {activeTab === 'danger' && (
            <div className="rounded-2xl p-6" style={{ border: '2px dashed var(--color-danger)', background: 'rgba(248,113,113,0.04)' }}>
              <div className="flex items-center gap-2 mb-4">
                <Shield size={18} style={{ color: 'var(--color-danger)' }} />
                <h3 className="font-syne font-bold" style={{ color: 'var(--color-danger)' }}>Danger Zone</h3>
              </div>
              <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
              <div className="mb-3">
                <label className="block text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Type <strong style={{ color: 'var(--color-danger)' }}>DELETE</strong> to confirm
                </label>
                <input
                  type="text"
                  className="input-base"
                  placeholder="DELETE"
                  value={deleteText}
                  onChange={e => setDeleteText(e.target.value)}
                />
              </div>
              <motion.button
                className="btn btn-danger"
                disabled={deleteText !== 'DELETE'}
                animate={deleteText !== 'DELETE' && deleteText.length > 0 ? { x: [-4, 4, -4, 4, 0] } : {}}
                transition={{ duration: 0.3 }}
                style={{ opacity: deleteText === 'DELETE' ? 1 : 0.5, cursor: deleteText === 'DELETE' ? 'pointer' : 'not-allowed' }}
              >
                Delete my account permanently
              </motion.button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
