import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Code2, Plane, BookOpen, CheckSquare, History } from 'lucide-react';

const items = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { path: '/codequest',  icon: Code2,           label: 'Code' },
  { path: '/tripflow',   icon: Plane,           label: 'Trip' },
  { path: '/learnsprint',icon: BookOpen,        label: 'Learn' },
  { path: '/taskpilot',  icon: CheckSquare,     label: 'Tasks' },
  { path: '/history',    icon: History,         label: 'History' },
];

export default function MobileNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden flex items-center justify-around px-2 py-2"
      style={{
        background: 'var(--bg-surface)',
        borderTop: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      {items.map(({ path, icon: Icon, label }) => (
        <NavLink
          key={path}
          to={path}
          className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg transition-colors"
          style={({ isActive }) => ({
            color: isActive ? 'var(--accent-codequest)' : 'var(--text-muted)',
          })}
        >
          <Icon size={20} />
          <span className="text-xs">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

