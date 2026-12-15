import { useCallback, useEffect, useState } from 'react';
import { api, STATUSES } from './api.js';
import Form from './Form.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let stale = false; // ignore responses from older searches
    Promise.all([api(`?${new URLSearchParams({ status, q })}`), api('/stats')])
      .then(([list, counts]) => {
        if (stale) return;
        setItems(list);
        setStats(counts);
        setError('');
      })
      .catch((e) => !stale && setError(e.message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [status, q, version]);

  async function run(action) {
    try {
      await action();
      setError('');
      reload();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  const save = (data) =>
    run(async () => {
      await api(editing ? `/${editing._id}` : '', editing ? 'PUT' : 'POST', data);
      setEditing(null);
    });

  const remove = (item) => {
    if (!window.confirm(`Delete the ${item.company} application?`)) return;
    if (editing?._id === item._id) setEditing(null);
    run(() => api(`/${item._id}`, 'DELETE'));
  };

  return (
    <main>
      <h1>Internship Tracker</h1>
      <ul className="stats">
        {STATUSES.map((s) => <li key={s}><strong>{stats[s] ?? 0}</strong> {s}</li>)}
      </ul>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="layout">
        <Form key={editing?._id ?? 'new'} initial={editing} onSave={save} onCancel={() => setEditing(null)} />
        <section>
          <div className="filters">
            <input aria-label="Search" placeholder="Search company or role" value={q} onChange={(e) => setQ(e.target.value)} />
            <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {loading && <p>Loading…</p>}
          {!loading && !items.length && <p>No applications to show. Add one or change the filters.</p>}
          {items.map((a) => (
            <article key={a._id} className="card">
              <h3>{a.company}: {a.role}</h3>
              <p>{a.status}{a.deadline && `, due ${a.deadline.slice(0, 10)}`}</p>
              {a.notes && <p>{a.notes}</p>}
              <button onClick={() => setEditing(a)}>Edit</button>
              <button onClick={() => remove(a)}>Delete</button>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
