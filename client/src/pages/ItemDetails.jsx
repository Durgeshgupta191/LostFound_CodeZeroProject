import { ArrowLeft, CalendarDays, CheckCircle2, MapPin, Pencil, ShieldCheck, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api.js';
import LoadingState from '../components/LoadingState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ItemDetails() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [failed, setFailed] = useState(false);
  const [verificationDescription, setVerificationDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/reports/${id}`).then(({ data }) => setReport(data.report)).catch(() => setFailed(true));
  }, [id, toast]);

  if (failed) return <div className="empty-state"><h2>Report not found</h2><p>This item may have been removed or the link may be incorrect.</p><Link className="button-primary" to="/explore">Explore reports</Link></div>;
  if (!report) return <LoadingState rows={1} />;
  const ownerId = report.userId?._id || report.userId;
  const isOwner = user?.id === ownerId;

  const submitClaim = async (event) => {
    event.preventDefault();
    if (verificationDescription.trim().length < 20) return toast('Please add at least 20 characters about how you can verify ownership.', 'error');
    setBusy(true);
    try {
      await api.post(`/claims/reports/${id}`, { verificationDescription });
      toast('Your ownership claim was sent to the report owner.');
      setVerificationDescription('');
    } catch (error) {
      toast(error.response?.data?.message || 'Your claim could not be submitted.', 'error');
    } finally { setBusy(false); }
  };

  const resolve = async () => {
    if (!window.confirm('Mark this report as resolved? You can’t edit it afterward.')) return;
    try {
      const { data } = await api.patch(`/reports/${id}/resolve`);
      setReport(data.report);
      toast('Report marked as resolved.');
    } catch (error) { toast(error.response?.data?.message || 'The report could not be updated.', 'error'); }
  };

  const remove = async () => {
    if (!window.confirm('Delete this report? This action can’t be undone.')) return;
    try {
      await api.delete(`/reports/${id}`);
      toast('Your report was deleted.');
      navigate('/my-reports');
    } catch (error) { toast(error.response?.data?.message || 'The report could not be deleted.', 'error'); }
  };

  return (
    <div className="detail-page">
      <Link to="/explore" className="back-link"><ArrowLeft size={15} /> Back to explore</Link>
      <div className="detail-grid">
        <div className="detail-main">
          {report.imageUrl ? <img className="detail-image" src={report.imageUrl} alt={report.itemName} /> : <div className="detail-image detail-placeholder"><span>{report.category}</span></div>}
          <div className="detail-content">
            <div className="item-card-top"><span className={`item-kind ${report.reportType}`}>{report.reportType === 'lost' ? 'Lost item' : 'Found item'}</span><span className={`status-pill ${report.status}`}>{report.status}</span></div>
            <h1>{report.itemName}</h1>
            <p className="detail-description">{report.description}</p>
            <div className="detail-facts"><span><MapPin size={16} /><span><small>Last seen</small><b>{report.location}</b></span></span><span><CalendarDays size={16} /><span><small>Date {report.reportType}</small><b>{new Date(report.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</b></span></span></div>
            <div className="detail-tags"><span>{report.category}</span><span>{report.color}</span></div>
          </div>
        </div>
        <aside className="detail-aside">
          {isOwner ? <div className="claim-panel"><ShieldCheck size={22} /><h2>Your report</h2><p>You can update your report or mark it resolved when your item is back where it belongs.</p><div className="owner-actions">{report.status === 'open' && <Link className="button-secondary" to={`/reports/${id}/edit`}><Pencil size={14} /> Edit report</Link>}<button className="button-secondary" onClick={resolve} disabled={report.status !== 'open'}><CheckCircle2 size={14} /> Mark resolved</button><button className="danger-button" onClick={remove}><Trash2 size={14} /> Delete report</button></div>{report.reportType === 'lost' && <Link to={`/matches`} className="detail-match-link">Check possible matches</Link>}</div> : report.reportType === 'found' && report.status === 'open' ? user ? <form className="claim-panel" onSubmit={submitClaim}><ShieldCheck size={22} /><h2>Is this yours?</h2><p>Share a detail only the owner would know. The person who found it will review your request.</p><label className="form-label">Help verify your claim<textarea rows="5" minLength="20" value={verificationDescription} onChange={(e) => setVerificationDescription(e.target.value)} placeholder="Describe a distinctive detail, where it was, or what was inside…" /></label><small className="character-count">{verificationDescription.length}/1500</small><button className="button-primary claim-submit" disabled={busy || verificationDescription.trim().length < 20}>{busy ? 'Sending…' : 'Send ownership claim'}</button></form> : <div className="claim-panel"><ShieldCheck size={22} /><h2>Think this might be yours?</h2><p>Sign in to share a detail and contact the person who found it.</p><Link className="button-primary claim-submit" to="/login">Sign in to claim</Link></div> : <div className="claim-panel"><ShieldCheck size={22} /><h2>Community report</h2><p>Reported by {report.userId?.name || 'a community member'}.</p><span className="detail-reporter">Be thoughtful and share only information needed to identify the item.</span></div>}
        </aside>
      </div>
    </div>
  );
}
