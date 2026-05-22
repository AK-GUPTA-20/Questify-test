// variant: 'stat-card' | 'session-card' | 'phase-content' | 'video-card' | 'step-card' | 'generic'
export default function LoadingSkeleton({ variant = 'generic', count = 1 }) {
  const items = Array.from({ length: count });

  const renderSkeleton = (key) => {
    switch (variant) {
      case 'stat-card':
        return (
          <div key={key} className="glass rounded-2xl p-5" style={{ border: '1px solid var(--border-default)' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="skeleton rounded-xl w-10 h-10" />
              <div className="skeleton h-3 rounded w-24" />
            </div>
            <div className="skeleton h-8 rounded w-16 mb-2" />
            <div className="skeleton h-2 rounded w-32" />
          </div>
        );

      case 'session-card':
        return (
          <div key={key} className="glass rounded-2xl p-5" style={{ border: '1px solid var(--border-default)' }}>
            <div className="flex justify-between mb-3">
              <div className="skeleton h-5 rounded-full w-20" />
              <div className="skeleton h-4 rounded w-16" />
            </div>
            <div className="skeleton h-5 rounded w-3/4 mb-2" />
            <div className="skeleton h-4 rounded w-full mb-1" />
            <div className="skeleton h-4 rounded w-2/3 mb-4" />
            <div className="flex gap-2">
              <div className="skeleton h-5 rounded-full w-14" />
              <div className="skeleton h-5 rounded-full w-16" />
              <div className="skeleton h-5 rounded-full w-12" />
            </div>
          </div>
        );

      case 'phase-content':
        return (
          <div key={key} className="space-y-3 p-4">
            <div className="skeleton h-5 rounded w-1/3 mb-4" />
            {[1, 0.85, 0.95, 0.7, 0.9].map((w, i) => (
              <div key={i} className="skeleton h-3 rounded" style={{ width: `${w * 100}%` }} />
            ))}
            <div className="skeleton h-3 rounded w-0" style={{ marginTop: '1rem' }} />
            {[0.8, 0.6].map((w, i) => (
              <div key={i} className="skeleton h-3 rounded" style={{ width: `${w * 100}%` }} />
            ))}
          </div>
        );

      case 'video-card':
        return (
          <div key={key} style={{ width: 280, flexShrink: 0 }}>
            <div className="skeleton rounded-xl w-full" style={{ height: 158, marginBottom: 10 }} />
            <div className="skeleton h-4 rounded w-full mb-2" />
            <div className="skeleton h-3 rounded w-1/2" />
          </div>
        );

      case 'step-card':
        return (
          <div key={key} className="glass rounded-xl p-4 flex gap-3" style={{ border: '1px solid var(--border-default)' }}>
            <div className="skeleton rounded-full w-6 h-6 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="skeleton h-4 rounded w-3/4 mb-2" />
              <div className="skeleton h-3 rounded w-full mb-1" />
              <div className="skeleton h-3 rounded w-1/2" />
            </div>
          </div>
        );

      default:
        return (
          <div key={key} className="glass rounded-2xl p-5" style={{ border: '1px solid var(--border-default)' }}>
            <div className="skeleton h-5 rounded w-1/2 mb-3" />
            <div className="skeleton h-3 rounded w-full mb-2" />
            <div className="skeleton h-3 rounded w-3/4" />
          </div>
        );
    }
  };

  return <>{items.map((_, i) => renderSkeleton(i))}</>;
}
