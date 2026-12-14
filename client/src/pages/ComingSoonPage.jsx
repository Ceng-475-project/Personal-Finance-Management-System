/** Placeholder for pages that will be built in the next steps. Props: title */
import { Link } from 'react-router-dom';

function ComingSoonPage({ title }) {
  return (
    <div className="card empty-state">
      <h2>{title}</h2>
      <p className="text-muted">This page will be added in an upcoming step.</p>
      <Link to="/" className="btn btn-primary">Back to Dashboard</Link>
    </div>
  );
}

export default ComingSoonPage;
