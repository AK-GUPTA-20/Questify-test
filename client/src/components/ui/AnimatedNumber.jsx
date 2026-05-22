import { useEffect } from 'react';
import { useMotionValue, animate, useTransform, motion } from 'framer-motion';

export default function AnimatedNumber({ value = 0, duration = 1.5, suffix = '', prefix = '' }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, v => Math.round(v).toLocaleString());

  useEffect(() => {
    const controls = animate(count, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
    });
    return controls.stop;
  }, [value, duration]);

  return (
    <span>
      {prefix}
      <motion.span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{rounded}</motion.span>
      {suffix}
    </span>
  );
}
