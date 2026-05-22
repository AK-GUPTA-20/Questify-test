import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

// phases: array of phase label strings
// current: 0-based index of active phase
// accent: 'codequest' | 'tripflow' | 'learnsprint' | 'taskpilot'
export default function StepProgress({ phases = [], current = 0, accent = 'codequest' }) {
  const accentColor = `var(--accent-${accent})`;
  const glowColor   = `var(--glow-${accent})`;

  return (
    <div className="flex items-center gap-0 w-full overflow-x-auto py-2">
      {phases.map((phase, i) => {
        const done    = i < current;
        const active  = i === current;
        const locked  = i > current;

        return (
          <div key={i} className="flex items-center flex-shrink-0" style={{ minWidth: 0 }}>
            {/* Step dot */}
            <div className="flex flex-col items-center gap-1.5">
              <motion.div
                className="relative rounded-full flex items-center justify-center"
                style={{
                  width:  active ? 32 : 24,
                  height: active ? 32 : 24,
                  background: done
                    ? accentColor
                    : active
                    ? 'transparent'
                    : 'var(--bg-elevated)',
                  border: done
                    ? 'none'
                    : active
                    ? `2px solid ${accentColor}`
                    : '2px solid var(--border-default)',
                  boxShadow: active ? `0 0 0 4px ${glowColor}` : 'none',
                  flexShrink: 0,
                }}
                animate={active ? {
                  boxShadow: [
                    `0 0 0 0px ${glowColor.replace(')', ', 0.6)')}`,
                    `0 0 0 8px ${glowColor.replace(')', ', 0)')}`,
                  ],
                } : {}}
                transition={active ? { duration: 1.5, repeat: Infinity } : {}}
              >
                {done ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  >
                    <Check size={13} color="#080C14" strokeWidth={3} />
                  </motion.div>
                ) : (
                  <span
                    className="text-[10px] font-bold font-mono"
                    style={{ color: active ? accentColor : 'var(--text-muted)' }}
                  >
                    {i + 1}
                  </span>
                )}
              </motion.div>

              {/* Phase label */}
              <span
                className="text-[10px] font-medium text-center whitespace-nowrap"
                style={{
                  color: done || active ? accentColor : 'var(--text-muted)',
                  maxWidth: 72,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {phase}
              </span>
            </div>

            {/* Connector line */}
            {i < phases.length - 1 && (
              <div
                className="h-[2px] mx-1"
                style={{
                  width: 32,
                  background: done
                    ? accentColor
                    : 'var(--border-default)',
                  flexShrink: 0,
                  borderRadius: 2,
                  transition: 'background 0.4s ease',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
