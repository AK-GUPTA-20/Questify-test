import { motion } from 'framer-motion';
import { useMemo } from 'react';

// activityLog: object { 'YYYY-MM-DD': count }
// accent: 'codequest' | 'tripflow' | 'learnsprint' | 'taskpilot'
export default function ActivityHeatmap({ activityLog = {}, accent = 'codequest' }) {
  const accentColor = `var(--accent-${accent})`;
  const WEEKS = 52;
  const DAYS  = 7;

  const cells = useMemo(() => {
    const today = new Date();
    const result = [];
    for (let w = WEEKS - 1; w >= 0; w--) {
      const week = [];
      for (let d = 0; d < DAYS; d++) {
        const date = new Date(today);
        date.setDate(today.getDate() - (w * 7 + (DAYS - 1 - d)));
        const key = date.toISOString().split('T')[0];
        week.push({ date: key, count: activityLog[key] || 0 });
      }
      result.push(week);
    }
    return result;
  }, [activityLog]);

  const maxCount = Math.max(1, ...Object.values(activityLog));
  const getOpacity = (count) => {
    if (count === 0) return 0.06;
    return Math.min(0.2 + (count / maxCount) * 0.8, 1);
  };

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const DAY_LABELS = ['Mon','','Wed','','Fri','',''];

  return (
    <div style={{ overflowX: 'auto' }}>
      <div className="flex gap-1">
        {/* Day labels */}
        <div className="flex flex-col gap-[3px] mr-1 pt-5">
          {DAY_LABELS.map((d, i) => (
            <div key={i} className="text-[9px] font-mono h-3 flex items-center"
              style={{ color: 'var(--text-muted)', width: 20 }}>
              {d}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div>
          {/* Month labels */}
          <div className="flex gap-[3px] mb-1 h-4">
            {cells.map((week, wi) => {
              const firstDay = new Date(week[0].date);
              const showMonth = firstDay.getDate() <= 7 || wi === 0;
              return (
                <div key={wi} className="w-3 text-[9px] font-mono flex-shrink-0"
                  style={{ color: 'var(--text-muted)' }}>
                  {showMonth ? MONTHS[firstDay.getMonth()].slice(0,1) : ''}
                </div>
              );
            })}
          </div>

          {/* Cells */}
          <div className="flex gap-[3px]">
            {cells.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {week.map(({ date, count }, di) => (
                  <motion.div
                    key={date}
                    className="heatmap-cell group relative"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: (wi * 7 + di) * 0.001, duration: 0.3 }}
                    style={{
                      background: accentColor,
                      opacity: getOpacity(count),
                    }}
                    title={`${date}: ${count} session${count !== 1 ? 's' : ''}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1.5 mt-3 justify-end">
        <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Less</span>
        {[0.06, 0.3, 0.55, 0.75, 1].map((op, i) => (
          <div key={i} className="w-3 h-3 rounded-sm" style={{ background: accentColor, opacity: op }} />
        ))}
        <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>More</span>
      </div>
    </div>
  );
}
