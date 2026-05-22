import Navbar from '../layout/Navbar.jsx';
import Sidebar from '../layout/Sidebar.jsx';
import MobileNav from '../layout/MobileNav.jsx';

export default function ModeLayout({ children }) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <Navbar />
      <Sidebar />
      <main className="md:ml-56 pt-16 pb-24 md:pb-0 min-h-screen">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}

