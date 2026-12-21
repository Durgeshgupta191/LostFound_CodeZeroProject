export default function PageHeader({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><p className="date-label">{eyebrow}</p><h1>{title}</h1>{description && <p className="welcome-sub">{description}</p>}</div>{action}</div>;
}
