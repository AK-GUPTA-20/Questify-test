// complexity: 'O(1)' | 'O(log n)' | 'O(n)' | 'O(n log n)' | 'O(n²)' | 'O(2ⁿ)' etc.
const COMPLEXITY_COLORS = {
  'O(1)':       { bg: 'rgba(52,211,153,0.12)',  text: '#34D399', label: 'Constant' },
  'O(log n)':   { bg: 'rgba(56,189,248,0.12)',  text: '#38BDF8', label: 'Logarithmic' },
  'O(n)':       { bg: 'rgba(96,165,250,0.12)',  text: '#60A5FA', label: 'Linear' },
  'O(n log n)': { bg: 'rgba(251,191,36,0.12)',  text: '#FBBF24', label: 'Linearithmic' },
  'O(n²)':      { bg: 'rgba(251,146,60,0.12)',  text: '#FB923C', label: 'Quadratic' },
  'O(n³)':      { bg: 'rgba(248,113,113,0.12)', text: '#F87171', label: 'Cubic' },
  'O(2ⁿ)':      { bg: 'rgba(248,113,113,0.15)', text: '#EF4444', label: 'Exponential' },
};

const PLAIN_ENGLISH = {
  'O(1)':       'Runs in the same time no matter how big the input.',
  'O(log n)':   'Gets faster gains as input grows. Think: binary search.',
  'O(n)':       'Scales linearly — double input, double time.',
  'O(n log n)': 'Typical of efficient sorting algorithms like merge sort.',
  'O(n²)':      'Nested loops. Slow for large inputs.',
  'O(n³)':      'Triple nesting. Very slow — avoid for n > 100.',
  'O(2ⁿ)':      'Exponential growth. Only works for tiny inputs.',
};

export default function ComplexityBadge({ time, space }) {
  const Badge = ({ label, complexity, type }) => {
    if (!complexity) return null;
    const normalized = complexity.trim();
    const style = COMPLEXITY_COLORS[normalized] || {
      bg: 'var(--bg-elevated)', text: 'var(--text-secondary)', label: '',
    };
    const explanation = PLAIN_ENGLISH[normalized] || '';

    return (
      <div className="relative group">
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-medium cursor-help"
          style={{ background: style.bg, color: style.text, border: `1px solid ${style.text}33` }}
        >
          <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>{type}:</span>
          {normalized}
        </div>
        {explanation && (
          <div
            className="absolute bottom-full left-0 mb-2 w-52 p-3 rounded-xl text-xs leading-relaxed opacity-0 group-hover:opacity-100 pointer-events-none z-50"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-default)',
              color: 'var(--text-secondary)',
              fontFamily: "'Outfit', sans-serif",
              transition: 'opacity 0.2s ease',
              boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
            }}
          >
            <span className="font-semibold block mb-1" style={{ color: style.text }}>{style.label}</span>
            {explanation}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Badge label="Time" complexity={time}  type="Time" />
      <Badge label="Space" complexity={space} type="Space" />
    </div>
  );
}
