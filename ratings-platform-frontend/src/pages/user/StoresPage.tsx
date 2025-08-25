import React, { useEffect, useMemo, useState } from 'react';
import api from '../../lib/api';

type Store = { id: number; name: string; email: string; address: string };
type Row = Store & { average?: number; myRating?: number | null };

export default function StoresPage() {
  const [stores, setStores] = useState<Row[]>([]);
  const [q, setQ] = useState('');

  const load = async () => {
    const res = await api.get<Store[]>('/stores'); // protected by JwtAuthGuard
    const items = await Promise.all(res.data.map(async (s) => {
      // get averages and my rating (simple, N+1 ok for challenge)
      const avg = await api.get<{ storeId: number; average: number }>(`/ratings/store/${s.id}/average`);
      const my = await api.get<{ storeId: number; value: number; id: number } | null>(`/ratings/my?storeId=${s.id}`);
      return { ...s, average: avg.data.average, myRating: my?.data?.value ?? null };
    }));
    setStores(items);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return stores;
    return stores.filter(s => s.name.toLowerCase().includes(t) || s.address.toLowerCase().includes(t));
  }, [q, stores]);

  const submitRating = async (storeId: number, value: number) => {
    await api.post('/ratings', { storeId, value });
    await load();
  };

  return (
    <div style={{ maxWidth: 900, margin: '20px auto' }}>
      <h2>Stores</h2>
      <input placeholder="Search by name or address..." value={q} onChange={(e)=>setQ(e.target.value)} style={{ width: '100%', marginBottom: 12 }}/>
      <table width="100%" cellPadding={8} style={{ borderCollapse: 'collapse' }}>
        <thead><tr><th>Name</th><th>Address</th><th>Avg</th><th>My Rating</th><th>Rate</th></tr></thead>
        <tbody>
          {filtered.map(s => (
            <tr key={s.id} style={{ borderTop: '1px solid #eee' }}>
              <td>{s.name}</td>
              <td>{s.address}</td>
              <td>{s.average?.toFixed(2) ?? '0.00'}</td>
              <td>{s.myRating ?? '-'}</td>
              <td>
                {[1,2,3,4,5].map(n => (
                  <button
                    key={n}
                    onClick={() => submitRating(s.id, n)}
                    style={{ marginRight: 4, background: s.myRating===n ? '#222' : '#eee', color: s.myRating===n ? '#fff' : '#000' }}
                  >{n}</button>
                ))}
              </td>
            </tr>
          ))}
          {!filtered.length && <tr><td colSpan={5}>No stores.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
