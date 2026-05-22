// percent: 0-100
// accent: 'codequest' | 'tripflow' | 'learnsprint' | 'taskpilot'
// size: number (diameter in px)
export default function ProgressRing({ percent = 0, accent = 'taskpilot', size = 88 }) {
  const R  = (size - 8) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * R;
  const offset = circumference - (percent / 100) * circumference;
  const color = `var(--accent-${accent})`;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--border-default)" strokeWidth={6} />
        <circle
          cx={cx} cy={cy} r={R}
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
            filter: `drop-shadow(0 0 4px ${color}66)`,
          }}
        />
      </svg>
      <span
        className="absolute text-center font-bold"
        style={{ fontFamily: "'JetBrains Mono', monospace", color, fontSize: size > 60 ? 14 : 11 }}
      >
        {Math.round(percent)}%
      </span>
    </div>
  );
}
