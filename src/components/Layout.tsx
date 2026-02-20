import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider';
import { FirebaseNotice } from './FirebaseNotice';

export const Layout = () => {
  const { profile, logout } = useAuth();

  const nav = [
    ['Dashboard', '/app'],
    ['Sessions', '/app/sessions'],
    ['Create', '/app/create'],
    ['Leaderboards', '/app/leaderboards'],
    ['Profile', '/app/profile']
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <nav className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-bold text-cyan-400">SportPulse</Link>
          <div className="flex gap-2 items-center text-sm">
            {nav.map(([label, href]) => <Link key={href} className="btn-secondary" to={href}>{label}</Link>)}
            {profile?.role === 'admin' && <Link className="btn-secondary" to="/app/admin">Admin</Link>}
            <button className="btn-primary" onClick={() => logout()}>Logout</button>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl p-4"><FirebaseNotice /><Outlet /></main>
    </div>
  );
};
