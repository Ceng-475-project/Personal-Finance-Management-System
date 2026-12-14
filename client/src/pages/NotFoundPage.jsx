/** 404 page shown for unknown URLs inside the signed-in layout. */
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="card empty-state">
      <h2>404 — Page Not Found</h2>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">Back to Dashboard</Link>
    </div>
  );
}

export default NotFoundPage;
