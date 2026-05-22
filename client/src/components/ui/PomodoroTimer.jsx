import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw } from 'lucide-react';

const DURATION = 25 * 60; // 25 minutes in seconds

function playBell() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(830, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(415, ctx.currentTime + 0.8);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.8);
  } catch (_) {}
}

// accent: 'codequest' | 'tripflow' | 'learnsprint' | 'taskpilot'
// onComplete: callback when timer finishes
export default function PomodoroTimer({ accent = 'taskpilot', onComplete }) {
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  const color = `var(--accent-${accent})`;
  const percent = (timeLeft / DURATION) * 100;
  const R = 38;
  const circumference = 2 * Math.PI * R;
  const offset = circumference - (percent / 100) * circumference;

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');

  const reset = useCallback(() => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setTimeLeft(DURATION);
  }, []);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            playBell();
            onComplete?.();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, onComplete]);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Ring timer */}
      <div className="relative">
        <svg width={92} height={92} viewBox="0 0 92 92" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={46} cy={46} r={R} fill="none" stroke="var(--border-default)" strokeWidth={6} />
          <circle
            cx={46} cy={46} r={R}
            fill="none"
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 1s linear',
              filter: running ? `drop-shadow(0 0 4px ${color}66)` : 'none',
            }}
          />
        </svg>
        {/* Time display */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 600, color }}
        >
          {mins}:{secs}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <motion.button
          onClick={() => setRunning(r => !r)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer"
          style={{
            background: running ? 'var(--bg-elevated)' : color,
            color: running ? 'var(--text-primary)' : '#080C14',
            border: running ? '1px solid var(--border-default)' : 'none',
          }}
          whileTap={{ scale: 0.93 }}
        >
          {running ? <Pause size={12} /> : <Play size={12} />}
          {running ? 'Pause' : timeLeft === DURATION ? 'Start' : 'Resume'}
        </motion.button>

        <motion.button
          onClick={reset}
          className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' }}
          whileTap={{ scale: 0.9 }}
        >
          <RotateCcw size={12} style={{ color: 'var(--text-muted)' }} />
        </motion.button>
      </div>
    </div>
  );
}
