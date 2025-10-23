import React, { useEffect, useState } from 'react';
import axios from 'axios';
import RequestDetail from './RequestDetail';

const API = 'http://localhost:4000';

export default function PendingList() {
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);

  async function fetchPending() {
    const res = await axios.get(`${API}/api/help-requests/pending`);
    setList(res.data);
  }

  useEffect(() => { fetchPending(); const id = setInterval(fetchPending, 5000); return () => clearInterval(id); }, []);

  return (
    <div style={{ display: 'flex', gap: 20 }}>
      <div style={{ width: 420 }}>
        <h2>Pending Requests</h2>
        <button onClick={fetchPending}>Refresh</button>
        <ul>
          {list.map(r => (
            <li key={r.id} style={{ marginTop: 10, cursor: 'pointer' }}>
              <div onClick={() => setSelected(r.id)}>
                <strong>{r.customer.name}</strong> ({r.customer.phone})<br />
                <small>{r.question}</small><br />
                <em>Created: {new Date(r.createdAt).toLocaleString()}</em>
              </div>
            </li>
          ))}
          {list.length === 0 && <li>No pending requests</li>}
        </ul>
      </div>

      <div style={{ flex: 1 }}>
        {selected ? <RequestDetail id={selected} onDone={() => { setSelected(null); fetchPending(); }} /> : <div>Select a request to see details</div>}
      </div>
    </div>
  );
}
