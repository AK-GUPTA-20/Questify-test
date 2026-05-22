import { motion } from 'framer-motion';

/**
 * GlassCard — theme-aware elevated card
 *
 * Props:
 *   accentColor  – hex string (e.g. "#F59E0B") for left border + glow
 *   accent       – mode key string: 'codequest' | 'tripflow' | 'learnsprint' | 'taskpilot'
 *   padding      – default 'p-5'
 *   onClick      – makes card interactive
 */
export default function GlassCard({
  children,
  accent,        // mode key → uses CSS var
  accentColor,   // raw hex → used directly
  className = '',
  onClick,
  padding = 'p-5',
  style = {},
}) {
  const accentHex = accentColor || (accent ? `var(--accent-${accent})` : null);
  const glowHex   = accent ? `var(--glow-${accent})` : null;

  return (
    <motion.div
      onClick={onClick}
      className={`relative rounded-2xl overflow-hidden ${padding} ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={{
        background:          'var(--bg-card)',
        border:              accentHex
          ? `1px solid var(--border-default)`
          : '1px solid var(--border-default)',
        borderLeft:          accentHex ? `3px solid ${accentHex}` : '1px solid var(--border-default)',
        backdropFilter:      'blur(16px)',
        WebkitBackdropFilter:'blur(16px)',
        boxShadow:           '0 4px 24px rgba(0,0,0,0.25), 0 1px 0 var(--border-subtle)',
        ...style,
      }}
      whileHover={onClick ? {
        y: -2,
        boxShadow: glowHex
          ? `0 8px 40px ${glowHex}, 0 4px 24px rgba(0,0,0,0.3)`
          : '0 8px 32px rgba(0,0,0,0.35)',
      } : undefined}
      transition={{ duration: 0.18 }}
    >
      {children}
    </motion.div>
  );
}
