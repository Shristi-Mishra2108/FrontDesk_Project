import React from 'react';
import PendingList from './components/PendingList';

export default function App() {
  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif' }}>
      <h1>Supervisor UI</h1>
      <p>View pending help requests and answer them.</p>
      <PendingList />
    </div>
  );
}
