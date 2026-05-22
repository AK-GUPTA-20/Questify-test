import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

// score: 1-10
export default function ComfortGauge({ score = 7 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  const R = 60;
  const STROKE = 10;
  const SIZE   = 160;
  const cx     = SIZE / 2;
  const cy     = SIZE / 2;
  const FULL_ANGLE = 240; // degrees of arc
  const START_ANGLE = -210; // starts bottom-left

  const getColor = (s) => s >= 7 ? '#34D399' : s >= 4 ? '#FBBF24' : '#F87171';
  const getLabel = (s) => s >= 7 ? 'Excellent' : s >= 4 ? 'Good' : s >= 2 ? 'Fair' : 'Poor';

  const toRad = (deg) => (deg * Math.PI) / 180;

  const describeArc = (startDeg, endDeg) => {
    const s = toRad(startDeg);
    const e = toRad(endDeg);
    const x1 = cx + R * Math.cos(s);
    const y1 = cy + R * Math.sin(s);
    const x2 = cx + R * Math.cos(e);
    const y2 = cy + R * Math.sin(e);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2}`;
  };

  const circumference = 2 * Math.PI * R;
  const arcLength = (FULL_ANGLE / 360) * circumference;
  const filled = (score / 10) * arcLength;

  const color = getColor(score);
  const label = getLabel(score);

  const trackPath = describeArc(START_ANGLE, START_ANGLE + FULL_ANGLE);
  const fillEnd   = START_ANGLE + (score / 10) * FULL_ANGLE;
  const fillPath  = describeArc(START_ANGLE, fillEnd);

  return (
    <div ref={ref} className="flex flex-col items-center gap-2">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        {/* Track */}
        <path
          d={trackPath}
          fill="none"
          stroke="var(--border-default)"
          strokeWidth={STROKE}
          strokeLinecap="round"
        />
        {/* Fill */}
        <motion.path
          d={fillPath}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={inView ? { pathLength: 1 } : {}}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
        />
        {/* Score text */}
        <text x={cx} y={cy - 4} textAnchor="middle" fill={color}
          style={{ fontSize: 28, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>
          {score}
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fill="var(--text-muted)"
          style={{ fontSize: 10, fontFamily: "'Outfit', sans-serif" }}>
          / 10
        </text>
      </svg>
      <span className="text-sm font-semibold" style={{ color, fontFamily: "'Syne', sans-serif" }}>
        {label}
      </span>
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Comfort Score</span>
    </div>
  );
}
