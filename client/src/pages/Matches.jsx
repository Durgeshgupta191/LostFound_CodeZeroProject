import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import api from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  useEffect(() => {
    api.get('/matches').then(({ data }) => setMatches(data.matches)).catch(() => toast('Your possible matches could not be loaded.', 'error')).finally(() => setLoading(false));
  }, [toast]);

  return <>
    <PageHeader eyebrow="A LITTLE LOST, A LITTLE FOUND" title="Smart matches" description="A thoughtful match between details can help your item find its way back." />
    <div className="match-explainer"><Sparkles size={18} /><span>Matches are ranked by category, location, color, description details, and how close the dates are.</span></div>
    {loading ? <LoadingState rows={3} /> : matches.length ? <div className="match-list">{matches.map((match) => <article className="match-card" key={`${match.lostReport._id}-${match.report._id}`}><div className="match-score"><strong>{match.score}</strong><small>match</small></div><div className="match-copy"><span className="item-kind found">Possible found item</span><h2>{match.report.itemName}</h2><p>Could match your <Link to={`/items/${match.lostReport._id}`}>{match.lostReport.itemName}</Link></p><div className="match-attributes">{match.matchingAttributes.map((attribute) => <span key={attribute}>{attribute}</span>)}</div></div><Link className="match-view" to={`/items/${match.report._id}`} aria-label={`View ${match.report.itemName}`}><ArrowUpRight size={19} /></Link></article>)}</div> : <div className="empty-state"><div className="empty-icon"><Sparkles size={22} /></div><h2>No matches just yet</h2><p>Once you report a lost item, we’ll compare it with new found reports and show the closest matches here.</p><Link className="button-primary" to="/report">Report a lost item</Link></div>}
  </>;
}
