import { ArrowRight, Bell, FileText, LayoutDashboard, LogOut, MapPin, Plus, Search, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../services/api.js';
import LoadingState from '../components/LoadingState.jsx';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  useEffect(() => {
    api.get('/reports/stats').then(({ data }) => { setStats(data.stats); setRecent(data.recentReports); })
      .catch(() => toast('Dashboard information could not be loaded.', 'error')).finally(() => setLoading(false));
  }, [toast]);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand"><span className="brand-mark">L</span> lostlink</Link>
        <span className="side-label">WORKSPACE</span>
        <Link className="side-link active" to="/dashboard"><LayoutDashboard size={17} /><span>Overview</span></Link>
        <Link className="side-link" to="/explore"><Search size={17} /><span>Explore items</span></Link>
        <Link className="side-link" to="/matches"><Sparkles size={17} /><span>Smart matches</span></Link>
        <span className="side-label side-spaced">YOUR ACTIVITY</span>
        <Link className="side-link" to="/my-reports"><FileText size={17} /><span>My reports</span></Link>
        <Link className="side-link" to="/claims">♧ <span>Claim requests</span></Link>
        <div className="sidebar-bottom"><div className="campus-card"><span>COMMUNITY</span><b>Your campus, together.</b><small>Every report brings us closer.</small></div>
          <button className="profile-menu" onClick={signOut}><span className="avatar">{(user?.name || 'A')[0]}</span><span><b>{user?.name || 'Member'}</b><small>{user?.email || 'Member'}</small></span><LogOut size={15} /></button>
        </div>
      </aside>
      <main className="dashboard-main">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> Overview</div><div className="top-actions"><Link className="icon-button" aria-label="Claim requests" to="/claims"><Bell size={18} /></Link><span className="avatar small">{(user?.name || 'M')[0]}</span></div></header>
        <div className="dashboard-content">
          <div className="welcome-row"><div><p className="date-label">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}</p><h1>Good morning, {user?.name?.split(' ')[0] || 'Member'} <span>✦</span></h1><p className="welcome-sub">Here’s what’s happening around your campus.</p></div><Link to="/report" className="button-primary"><Plus size={17} /> Report an item</Link></div>
          <section className="stats-grid">
            <div className="stat-card"><div className="stat-head"><span>Lost items</span><span className="stat-icon lost">⌁</span></div><strong>{loading ? '…' : stats?.lostItems ?? 0}</strong><small>Waiting to be found</small></div>
            <div className="stat-card"><div className="stat-head"><span>Found items</span><span className="stat-icon found">⌕</span></div><strong>{loading ? '…' : stats?.foundItems ?? 0}</strong><small>Ready to go home</small></div>
            <div className="stat-card match-stat"><div className="stat-head"><span>Possible matches</span><span className="stat-icon matches"><Sparkles size={17} /></span></div><strong>{loading ? '…' : stats?.possibleMatches ?? 0}</strong><small>We’re looking for you</small></div>
            <div className="stat-card"><div className="stat-head"><span>Reunited</span><span className="stat-icon reunited">✓</span></div><strong>{loading ? '…' : stats?.recoveredItems ?? 0}</strong><small>Stories with happy endings</small></div>
          </section>
          <section className="dashboard-grid">
            <div className="panel recent-panel"><div className="panel-heading"><div><h2>Recently reported</h2><p>New items from your community</p></div><Link to="/explore" className="subtle-link">View all <ArrowRight size={15} /></Link></div>{loading ? <LoadingState rows={2} /> : recent.length ? <div className="recent-item-list">{recent.slice(0, 3).map((report) => <Link className="recent-report" key={report._id} to={`/items/${report._id}`}><span className={`recent-icon ${report.reportType}`}><MapPin size={16} /></span><span><b>{report.itemName}</b><small>{report.location} · {report.userId?.name}</small></span><span className={`item-kind ${report.reportType}`}>{report.reportType}</span></Link>)}</div> : <div className="empty-dashboard"><div className="empty-illustration"><Search size={25} /></div><b>Your community starts here</b><p>When someone reports an item, you’ll find it here.</p><Link to="/explore">Explore all items <ArrowRight size={14} /></Link></div>}</div>
            <div className="panel community-panel"><div className="panel-heading"><div><h2>A little kindness</h2><p>Can make a big difference</p></div><span className="community-spark"><Sparkles size={17} /></span></div><div className="community-quote">“The smallest act of kindness is worth more than the grandest intention.”</div><div className="community-foot"><span>Pass it on</span><span>♥</span></div><Link className="community-action" to="/report">Help someone find their way home <ArrowRight size={15} /></Link></div>
          </section>
          <footer className="dashboard-footer">LostLink <span>·</span> Making lost a little less lost.</footer>
        </div>
      </main>
    </div>
  );
}
