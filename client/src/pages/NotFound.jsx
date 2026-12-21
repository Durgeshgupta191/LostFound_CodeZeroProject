import { Link } from 'react-router-dom';

export default function NotFound() {
  return <main className="not-found"><span>404</span><h1>This page wandered off.</h1><p>Let’s get you back to somewhere familiar.</p><Link to="/">Back to LostLink</Link></main>;
}
