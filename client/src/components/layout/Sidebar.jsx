import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Code2, Plane, BookOpen, CheckSquare, History, Star, Trophy, Compass } from 'lucide-react';
import { MODES } from '../../utils/constants.js';

const ACCENT_MAP = {
  '/codequest':   MODES.codequest.accent,
  '/tripflow':    MODES.tripflow.accent,
  '/learnsprint': MODES.learnsprint.accent,
  '/taskpilot':   MODES.taskpilot.accent,
};

const navItems = [
  { path: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard, accent: null },
  { path: '/codequest',  label: 'CodeQuest',  icon: Code2,           accent: MODES.codequest.accent },
  { path: '/tripflow',   label: 'TripFlow',   icon: Plane,           accent: MODES.tripflow.accent },
  { path: '/learnsprint',label: 'LearnSprint',icon: BookOpen,        accent: MODES.learnsprint.accent },
  { path: '/taskpilot',  label: 'TaskPilot',  icon: CheckSquare,     accent: MODES.taskpilot.accent },
  { path: '/explore',    label: 'Explore',    icon: Compass,         accent: null },
  { path: '/leaderboard',label: 'Leaderboard',icon: Trophy,          accent: null },
  { path: '/history',    label: 'History',    icon: History,         accent: null },
  { path: '/favourites', label: 'Favourites', icon: Star,            accent: null },
];

export default function Sidebar() {
  return (
    <aside
      className="fixed left-0 top-16 bottom-0 w-56 hidden md:flex flex-col py-4 z-40"
      style={{
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      <nav className="flex flex-col gap-0.5 px-3">
        {navItems.map(({ path, label, icon: Icon, accent }) => (
          <NavLink
            key={path}
            to={path}
            className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200"
            style={({ isActive }) => ({
              background: isActive ? (accent ? `${accent}18` : 'var(--bg-card-hover)') : 'transparent',
              color: isActive ? (accent || 'var(--text-primary)') : 'var(--text-secondary)',
              fontWeight: isActive ? 600 : 400,
            })}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 w-0.5 h-5 rounded-r-full"
                    style={{ backgroundColor: accent || 'var(--accent-codequest)' }}
                    initial={false}
                    transition={{ duration: 0.25 }}
                  />
                )}
                <Icon size={16} style={{ color: isActive ? (accent || 'var(--accent-codequest)') : 'var(--text-muted)', flexShrink: 0 }} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

