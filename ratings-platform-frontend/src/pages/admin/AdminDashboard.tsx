import React, { useEffect, useState } from 'react';
import api from '../../lib/api';

export default function AdminDashboard() {
  const [totals, setTotals] = useState<{users:number;stores:number;ratings:number} | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });

  const load = async () => {
    const t = await api.get('/admin/dashboard');
    setTotals(t.data);
    const u = await api.get('/admin/users', { params: { ...filters, page: 1, limit: 10, sortBy: 'created_at', sortOrder: 'DESC' } });
    setUsers(u.data.data);
    const s = await api.get('/admin/stores', { params: { name: filters.name, address: filters.address, page: 1, limit: 10 } });
    setStores(s.data.data);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);
  const apply = async () => load();

  return (
    <div style={{ maxWidth: 1100, margin: '20px auto' }}>
      <h2>Admin Dashboard</h2>

      {totals && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
          <div>Users: {totals.users}</div>
          <div>Stores: {totals.stores}</div>
          <div>Ratings: {totals.ratings}</div>
        </div>
      )}

      <h3>Filters</h3>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input placeholder="Name" value={filters.name} onChange={e=>setFilters({...filters, name: e.target.value})}/>
        <input placeholder="Email" value={filters.email} onChange={e=>setFilters({...filters, email: e.target.value})}/>
        <input placeholder="Address" value={filters.address} onChange={e=>setFilters({...filters, address: e.target.value})}/>
        <select value={filters.role} onChange={e=>setFilters({...filters, role: e.target.value})}>
          <option value="">All roles</option>
          <option value="admin">admin</option>
          <option value="user">user</option>
          <option value="store_owner">store_owner</option>
        </select>
        <button onClick={apply}>Apply</button>
      </div>

      <h3>Users</h3>
      <table width="100%" cellPadding={8}><thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Role</th></tr></thead>
      <tbody>
        {users.map(u => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.address}</td><td>{u.role}</td></tr>)}
        {!users.length && <tr><td colSpan={4}>No users.</td></tr>}
      </tbody></table>

      <h3 style={{ marginTop: 24 }}>Stores</h3>
      <table width="100%" cellPadding={8}><thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Owner</th><th>Average</th></tr></thead>
      <tbody>
        {stores.map((s:any) => <tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td>{s.address}</td><td>{s.owner?.name || '-'}</td><td>{s.average?.toFixed?.(2) ?? '0.00'}</td></tr>)}
        {!stores.length && <tr><td colSpan={5}>No stores.</td></tr>}
      </tbody></table>
    </div>
  );
}
