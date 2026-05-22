import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { Zap, History, Star, LayoutDashboard, User, LogOut, Menu, X, ChevronDown, Trophy, Compass } from 'lucide-react';
import ThemeToggle from '../ui/ThemeToggle';
import useThemeStore from '../../store/themeStore';
import { useAuthStore } from '../../store/authStore';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/explore',   label: 'Explore',   icon: Compass },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/history',   label: 'History',   icon: History },
  { to: '/favourites',label: 'Favourites',icon: Star },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme } = useThemeStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 20));

  // Apply theme on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (to) => pathname === to || pathname.startsWith(to + '/');

  return (
    <>
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center px-5 md:px-10 h-16"
        style={{
          background: scrolled
            ? 'var(--bg-surface)'
            : 'transparent',
          borderBottom: `1px solid ${scrolled ? 'var(--border-subtle)' : 'transparent'}`,
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'none',
          boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.1)' : 'none',
        }}
        animate={{ backdropFilter: scrolled ? 'blur(20px)' : 'blur(0px)' }}
        transition={{ duration: 0.3 }}
      >
        {/* Logo */}
        <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2 mr-auto no-underline">
          <motion.div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--glow-codequest)', border: '1px solid var(--accent-codequest)' }}
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.4 }}
          >
            <Zap size={15} style={{ color: 'var(--accent-codequest)' }} />
          </motion.div>
          <span className="font-syne font-black text-lg" style={{ color: 'var(--text-primary)' }}>
            Questify<span style={{ color: 'var(--accent-codequest)' }}>AI</span>
          </span>
        </Link>

        {/* Desktop nav links */}
        {user && (
          <div className="hidden md:flex items-center gap-1 mr-4">
            {NAV_LINKS.map(({ to, label }) => (
              <Link key={to} to={to} className="relative px-3 py-1.5 rounded-lg no-underline" style={{ textDecoration: 'none' }}>
                <span
                  className="text-sm font-medium transition-colors"
                  style={{ color: isActive(to) ? 'var(--accent-codequest)' : 'var(--text-secondary)' }}
                >
                  {label}
                </span>
                {isActive(to) && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                    style={{ background: 'var(--accent-codequest)' }}
                  />
                )}
              </Link>
            ))}
          </div>
        )}

        {/* Right side */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {user ? (
            <div className="relative">
              <motion.button
                onClick={() => setAvatarOpen(o => !o)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-xl cursor-pointer"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)' }}
                whileHover={{ background: 'var(--bg-card-hover)' }}
                whileTap={{ scale: 0.97 }}
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-syne"
                  style={{
                    background: user.avatarColor || 'var(--accent-codequest)',
                    color: '#080C14',
                  }}
                >
                  {user.avatar || user.name?.[0]?.toUpperCase()}
                </div>
                <span className="hidden md:block text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {user.name?.split(' ')[0]}
                </span>
                <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
              </motion.button>

              {/* Avatar dropdown */}
              {avatarOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-12 w-48 rounded-xl overflow-hidden z-50"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}
                >
                  <Link to="/profile" onClick={() => setAvatarOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 no-underline hover:bg-[var(--bg-card)]"
                    style={{ color: 'var(--text-primary)', fontSize: '0.875rem' }}>
                    <User size={14} /> Profile
                  </Link>
                  <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0 1rem' }} />
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 cursor-pointer"
                    style={{ background: 'none', border: 'none', color: 'var(--color-danger)', fontSize: '0.875rem', textAlign: 'left' }}>
                    <LogOut size={14} /> Sign out
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-ghost text-sm">Sign in</Link>
              <Link to="/register" className="btn btn-primary text-sm">Get started</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          {user && (
            <motion.button
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)' }}
              onClick={() => setMobileOpen(o => !o)}
              whileTap={{ scale: 0.9 }}
            >
              {mobileOpen ? <X size={16} style={{ color: 'var(--text-primary)' }} /> : <Menu size={16} style={{ color: 'var(--text-primary)' }} />}
            </motion.button>
          )}
        </div>
      </motion.nav>

      {/* Mobile menu */}
      {mobileOpen && user && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="fixed top-16 left-0 right-0 z-40 p-4"
          style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-subtle)' }}
        >
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl mb-1 no-underline"
              style={{
                background: isActive(to) ? 'var(--glow-codequest)' : 'transparent',
                color: isActive(to) ? 'var(--accent-codequest)' : 'var(--text-secondary)',
              }}>
              <Icon size={16} />
              <span className="font-medium text-sm">{label}</span>
            </Link>
          ))}
        </motion.div>
      )}

      {/* Overlay to close dropdowns */}
      {avatarOpen && <div className="fixed inset-0 z-40" onClick={() => setAvatarOpen(false)} />}
    </>
  );
}
