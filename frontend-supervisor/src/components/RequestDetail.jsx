import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000';

export default function RequestDetail({ id, onDone }) {
  const [req, setReq] = useState(null);
  const [answer, setAnswer] = useState('');

  useEffect(() => {
    axios.get(`${API}/api/help-requests/${id}`).then(r => {
      setReq(r.data);
    });
  }, [id]);

  if (!req) return <div>Loading...</div>;

  async function submitAnswer() {
    if (!answer.trim()) return alert('Please enter an answer');
    await axios.post(`${API}/api/help-requests/${id}/answer`, { supervisorId: 'supervisor_1', answer });
    alert('Answer submitted — AI will follow up to caller.');
    onDone();
  }

  return (
    <div>
      <h3>Request Details</h3>
      <p><strong>From:</strong> {req.customer.name} ({req.customer.phone})</p>
      <p><strong>Question:</strong> {req.question}</p>
      <p><strong>AI tried:</strong> {req.aiAnswer || '(none)'}</p>

      <div style={{ marginTop: 10 }}>
        <textarea value={answer} onChange={e => setAnswer(e.target.value)} rows={6} style={{ width: '100%' }} placeholder="Type your answer to the customer..." />
        <div style={{ marginTop: 8 }}>
          <button onClick={submitAnswer}>Submit Answer</button>
          <button onClick={() => onDone()} style={{ marginLeft: 8 }}>Back</button>
        </div>
      </div>
    </div>
  );
}
