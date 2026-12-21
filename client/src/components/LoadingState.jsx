export default function LoadingState({ rows = 3 }) {
  return <div className="loading-list" aria-label="Loading items">{Array.from({ length: rows }, (_, index) => <div key={index} className="loading-card"><span /><div><i /><i /><i /></div></div>)}</div>;
}
