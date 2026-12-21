import { Bell, FileText, LayoutDashboard, LogOut, Search, Settings, Sparkles } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const navigation = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/explore', label: 'Explore items', icon: Search },
  { to: '/matches', label: 'Smart matches', icon: Sparkles },
  { to: '/my-reports', label: 'My reports', icon: FileText },
  { to: '/claims', label: 'Claim requests', icon: Bell },
];

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const logout = () => {
    signOut();
    navigate('/');
  };
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="brand"><span className="brand-mark">L</span> lostlink</NavLink>
        <span className="side-label">WORKSPACE</span>
        {navigation.slice(0, 3).map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}><Icon size={17} /><span>{label}</span></NavLink>)}
        <span className="side-label side-spaced">YOUR ACTIVITY</span>
        {navigation.slice(3).map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `side-link${isActive ? ' active' : ''}`}><Icon size={17} /><span>{label}</span></NavLink>)}
        <div className="sidebar-bottom">
          <div className="campus-card"><span>COMMUNITY</span><b>Your campus, together.</b><small>Every report brings us closer.</small></div>
          {user ? <><button className="profile-menu" onClick={() => navigate('/profile')}><span className="avatar">{(user?.name || 'M')[0]}</span><span><b>{user?.name || 'Member'}</b><small>{user?.email}</small></span><Settings size={15} /></button><button className="logout-link" onClick={logout}><LogOut size={15} /> Sign out</button></> : <div className="guest-actions"><button className="button-secondary" onClick={() => navigate('/login')}>Sign in</button><button className="button-primary" onClick={() => navigate('/register')}>Join LostLink</button></div>}
        </div>
      </aside>
      <main className="dashboard-main">
        <header className="topbar"><div className="breadcrumb">LostLink <span>/</span> Community</div><div className="top-actions"><button className="icon-button" aria-label="Claim requests" onClick={() => navigate('/claims')}><Bell size={18} /></button><span className="avatar small">{(user?.name || 'M')[0]}</span></div></header>
        <div className="dashboard-content"><Outlet /></div>
      </main>
    </div>
  );
}
