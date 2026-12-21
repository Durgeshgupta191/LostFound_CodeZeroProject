import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ItemCard from '../components/ItemCard.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import api from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

const initialFilters = { search: '', category: '', reportType: '', location: '', status: 'open' };

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({ ...initialFilters, reportType: searchParams.get('type') || '' });
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const toast = useToast();

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
        const { data } = await api.get('/reports', { params });
        setReports(data.reports);
        setTotal(data.pagination.total);
      } catch {
        toast('Items could not be loaded. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [filters, toast]);

  const update = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    if (key === 'reportType') {
      const next = new URLSearchParams(searchParams);
      value ? next.set('type', value) : next.delete('type');
      setSearchParams(next, { replace: true });
    }
  };

  return (
    <>
      <PageHeader eyebrow="COMMUNITY REPORTS" title="Explore items" description="Browse recent lost and found reports from your community." />
      <section className="filter-panel">
        <label className="search-field"><Search size={17} /><input value={filters.search} onChange={(e) => update('search', e.target.value)} placeholder="Search item name or description" /></label>
        <label className="filter-select"><SlidersHorizontal size={15} /><select value={filters.category} onChange={(e) => update('category', e.target.value)}><option value="">All categories</option>{['Electronics', 'Accessories', 'Bags', 'Documents', 'Clothing', 'Keys', 'Other'].map((value) => <option key={value}>{value}</option>)}</select></label>
        <select value={filters.reportType} onChange={(e) => update('reportType', e.target.value)} aria-label="Report type"><option value="">Lost & found</option><option value="lost">Lost items</option><option value="found">Found items</option></select>
        <select value={filters.status} onChange={(e) => update('status', e.target.value)} aria-label="Status"><option value="open">Open reports</option><option value="claimed">Claimed</option><option value="resolved">Resolved</option><option value="">All statuses</option></select>
        <label className="location-filter"><input value={filters.location} onChange={(e) => update('location', e.target.value)} placeholder="Location" /></label>
      </section>
      <div className="results-heading"><span><b>{total}</b> {total === 1 ? 'report' : 'reports'}</span>{Boolean(filters.search || filters.category || filters.reportType || filters.location || filters.status !== 'open') && <button onClick={() => { setFilters(initialFilters); setSearchParams({}); }}><X size={13} /> Clear filters</button>}</div>
      {loading ? <LoadingState rows={3} /> : reports.length ? <div className="items-grid">{reports.map((report) => <ItemCard key={report._id} report={report} />)}</div> : <div className="empty-state"><div className="empty-icon"><Search size={22} /></div><h2>No items found</h2><p>Try adjusting your search or filters to find what you’re looking for.</p><button className="button-secondary" onClick={() => { setFilters(initialFilters); setSearchParams({}); }}>Clear all filters</button></div>}
    </>
  );
}
