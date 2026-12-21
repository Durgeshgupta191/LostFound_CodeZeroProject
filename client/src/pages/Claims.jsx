import { Check, Clock3, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import LoadingState from '../components/LoadingState.jsx';
import api from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Claims() {
  const [tab, setTab] = useState('received');
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/claims/${tab}`);
      setClaims(data.claims);
    } catch { toast('Claim requests could not be loaded.', 'error'); }
    finally { setLoading(false); }
  }, [tab, toast]);
  useEffect(() => { load(); }, [load]);

  const review = async (claim, status) => {
    const action = status === 'approved' ? 'approve' : 'reject';
    if (!window.confirm(`${action === 'approve' ? 'Approve' : 'Reject'} this ownership claim?`)) return;
    try {
      await api.patch(`/claims/${claim._id}/review`, { status });
      toast(status === 'approved' ? 'Claim approved. The report is now resolved.' : 'Claim declined.');
      load();
    } catch (error) { toast(error.response?.data?.message || 'This claim could not be updated.', 'error'); }
  };

  return <>
    <PageHeader eyebrow="COMMUNITY CONNECTIONS" title="Claim requests" description="Review incoming ownership claims or see the requests you’ve sent." />
    <div className="tabs"><button className={tab === 'received' ? 'selected' : ''} onClick={() => setTab('received')}>Received claims</button><button className={tab === 'mine' ? 'selected' : ''} onClick={() => setTab('mine')}>My requests</button></div>
    {loading ? <LoadingState rows={2} /> : claims.length ? <div className="claim-list">{claims.map((claim) => <article className="claim-card" key={claim._id}><div className="claim-card-head"><div className="claim-avatar">{(claim.claimantId?.name || 'M')[0]}</div><div><h2>{tab === 'received' ? claim.claimantId?.name : claim.reportId?.itemName}</h2><p>{tab === 'received' ? `Claiming ${claim.reportId?.itemName}` : `Sent ${new Date(claim.createdAt).toLocaleDateString()}`}</p></div><span className={`status-pill ${claim.status}`}>{claim.status === 'pending' && <Clock3 size={12} />}{claim.status}</span></div><div className="verification-note"><b>Verification details</b><p>{claim.verificationDescription}</p></div>{tab === 'received' && claim.status === 'pending' && <div className="claim-actions"><button className="button-secondary" onClick={() => review(claim, 'rejected')}><X size={14} /> Decline</button><button className="button-primary" onClick={() => review(claim, 'approved')}><Check size={14} /> Approve claim</button></div>}</article>)}</div> : <div className="empty-state"><div className="empty-icon"><Clock3 size={22} /></div><h2>{tab === 'received' ? 'No claims to review' : 'No requests sent yet'}</h2><p>{tab === 'received' ? 'When someone recognizes an item you found, their claim and verification details will appear here.' : 'Your claim requests will appear here while the person who found an item reviews them.'}</p></div>}
  </>;
}
