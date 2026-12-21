import { CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ItemCard from '../components/ItemCard.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import api from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function MyReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/reports/mine');
      setReports(data.reports);
    } catch { toast('Your reports could not be loaded.', 'error'); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const remove = async (report) => {
    if (!window.confirm(`Delete “${report.itemName}”? This cannot be undone.`)) return;
    try { await api.delete(`/reports/${report._id}`); toast('Report deleted.'); load(); }
    catch (error) { toast(error.response?.data?.message || 'The report could not be deleted.', 'error'); }
  };
  const resolve = async (report) => {
    if (!window.confirm(`Mark “${report.itemName}” as resolved?`)) return;
    try { await api.patch(`/reports/${report._id}/resolve`); toast('Report marked resolved.'); load(); }
    catch (error) { toast(error.response?.data?.message || 'The report could not be updated.', 'error'); }
  };

  return <>
    <PageHeader eyebrow="YOUR ACTIVITY" title="My reports" description="Keep an eye on the items you’ve shared with the community." action={<Link className="button-primary" to="/report"><Plus size={16} /> New report</Link>} />
    {loading ? <LoadingState rows={3} /> : reports.length ? <div className="my-report-list">{reports.map((report) => <div className="my-report-wrap" key={report._id}><ItemCard report={report} /><div className="my-report-actions"><span className={`status-pill ${report.status}`}>{report.status}</span>{report.status === 'open' && <><Link to={`/reports/${report._id}/edit`} aria-label={`Edit ${report.itemName}`}><Pencil size={15} /></Link><button aria-label={`Mark ${report.itemName} resolved`} onClick={() => resolve(report)}><CheckCircle2 size={15} /></button></>}<button aria-label={`Delete ${report.itemName}`} onClick={() => remove(report)}><Trash2 size={15} /></button></div></div>)}</div> : <div className="empty-state"><div className="empty-icon"><Plus size={22} /></div><h2>Your reports will live here</h2><p>Share a lost or found item and your community can help make a connection.</p><Link className="button-primary" to="/report">Report an item</Link></div>}
  </>;
}
