import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useEffect } from 'react';
import useThemeStore from '../../store/themeStore';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'dark';

  // Apply theme to <html> on mount and change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <motion.button
      onClick={toggleTheme}
      className="relative w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden cursor-pointer"
      style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92, rotate: isDark ? -15 : 15 }}
      aria-label="Toggle theme"
    >
      <AnimatePresence mode="wait">
        {isDark ? (
          <motion.div
            key="moon"
            initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.25, ease: 'backOut' }}
          >
            <Moon size={16} style={{ color: 'var(--accent-learnsprint)' }} />
          </motion.div>
        ) : (
          <motion.div
            key="sun"
            initial={{ rotate: 90, opacity: 0, scale: 0.5 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: -90, opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.25, ease: 'backOut' }}
          >
            <Sun size={16} style={{ color: 'var(--accent-learnsprint)' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
