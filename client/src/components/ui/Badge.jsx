import { clsx } from 'clsx';

const VARIANT_STYLES = {
  codequest:  'bg-mint/10 text-mint border-mint/20',
  tripflow:   'bg-sky/10 text-sky border-sky/20',
  learnsprint:'bg-amber/10 text-amber border-amber/20',
  taskpilot:  'bg-violet/10 text-violet border-violet/20',
  easy:       'bg-mint/10 text-mint border-mint/20',
  medium:     'bg-amber/10 text-amber border-amber/20',
  hard:       'bg-danger/10 text-danger border-danger/20',
  success:    'bg-mint/10 text-mint border-mint/20',
  warning:    'bg-amber/10 text-amber border-amber/20',
  danger:     'bg-danger/10 text-danger border-danger/20',
  default:    'bg-white/5 text-subtle border-white/10',
};

export default function Badge({ children, variant = 'default', className, style }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border font-mono',
        VARIANT_STYLES[variant] || VARIANT_STYLES.default,
        className
      )}
      style={style}
    >
      {children}
    </span>
  );
}
