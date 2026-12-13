/**
 * Root component.
 * For now it only checks that the API is reachable; routing, auth and
 * pages will be added in the next steps.
 */
import { useEffect, useState } from 'react';

function App() {
  // 'loading' | 'ok' | 'error'
  const [apiStatus, setApiStatus] = useState('loading');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? setApiStatus('ok') : setApiStatus('error')))
      .catch(() => setApiStatus('error'));
  }, []);

  return (
    <main className="placeholder">
      <h1>FinTrack</h1>
      <p>Personal Finance Management System</p>
      <p className={`status status-${apiStatus}`}>API: {apiStatus}</p>
    </main>
  );
}

export default App;
