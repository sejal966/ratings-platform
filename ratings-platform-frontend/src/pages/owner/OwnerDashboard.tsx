import React, { useEffect, useState } from 'react';
import api from '../../lib/api';

export default function OwnerDashboard() {
  const [stores, setStores] = useState<{ id: number; name: string }[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [raters, setRaters] = useState<any[]>([]);
  const [avg, setAvg] = useState<number>(0);

  const loadMyStores = async () => {
    // simple: fetch all stores then filter by owner on client (or add dedicated endpoint later)
    const res = await api.get('/stores');
    // If your /stores returns owner, filter by current owner might need /auth/me OR store owner endpoints
    setStores(res.data); // assume minimal; you can tailor to your backend
  };

  const loadRatings = async (storeId: number) => {
    const a = await api.get(`/ratings/store/${storeId}/average`);
    setAvg(a.data.average);
    const r = await api.get(`/stores/${storeId}/ratings`); // protected owner-only
    setRaters(r.data);
  };

  useEffect(() => { loadMyStores(); }, []);
  useEffect(() => { if (selected) loadRatings(selected); }, [selected]);

  return (
    <div style={{ maxWidth: 900, margin: '20px auto' }}>
      <h2>Owner Dashboard</h2>
      <div>
        <label>Choose store: </label>
        <select value={selected ?? ''} onChange={e=>setSelected(Number(e.target.value))}>
          <option value="" disabled>Select</option>
          {stores.map((s:any) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {selected && (
        <>
          <h3 style={{ marginTop: 16 }}>Average: {avg.toFixed(2)}</h3>
          <table width="100%" cellPadding={8}>
            <thead><tr><th>User</th><th>Email</th><th>Rating</th><th>Date</th></tr></thead>
            <tbody>
              {raters.map((r:any) => (
                <tr key={r.ratingId}>
                  <td>{r.user.name}</td>
                  <td>{r.user.email}</td>
                  <td>{r.value}</td>
                  <td>{new Date(r.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {!raters.length && <tr><td colSpan={4}>No ratings yet.</td></tr>}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
