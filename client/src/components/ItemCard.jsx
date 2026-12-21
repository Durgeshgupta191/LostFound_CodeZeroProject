import { ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ItemCard({ report, action }) {
  return (
    <article className="item-card">
      {report.imageUrl ? <img className="item-image" src={report.imageUrl} alt={report.itemName} loading="lazy" /> : <div className={`item-image item-placeholder ${report.category?.toLowerCase().replaceAll(' ', '-')}`}><span>{report.category}</span></div>}
      <div className="item-card-content">
        <div className="item-card-top"><span className={`item-kind ${report.reportType}`}>{report.reportType === 'lost' ? 'Lost item' : 'Found item'}</span><span className="item-date">{new Date(report.date || report.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div>
        <Link to={`/items/${report._id}`} className="item-name">{report.itemName}<ArrowUpRight size={15} /></Link>
        <p className="item-description">{report.description}</p>
        <div className="item-meta"><span><MapPin size={13} />{report.location}</span><span>{report.color}</span></div>
        {action && <div className="item-card-action">{action}</div>}
      </div>
    </article>
  );
}
