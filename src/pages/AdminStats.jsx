import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function AdminStats() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [clubs, setClubs] = useState([]);
    const [tab, setTab] = useState('stats');

    const fetchAll = async () => {
        const [statsRes, usersRes, clubsRes] = await Promise.all([
            api.get('/admin/stats'),
            api.get('/admin/users'),
            api.get('/clubs'),
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data);
        setClubs(clubsRes.data);
    };

    useEffect(() => { fetchAll(); }, []);

    const handleRoleChange = async (userId, newRole) => {
        await api.patch(`/admin/users/${userId}/role`, { role: newRole });
        fetchAll();
    };

    const handleLeaderChange = async (clubId, leaderId) => {
        if (!leaderId) return;
        await api.patch(`/admin/clubs/${clubId}/leader`, { leader_id: leaderId });
        fetchAll();
    };

    if (!stats) return <div className="page"><p>Loading...</p></div>;

    return (
        <div className="page">
            <div className="page-header">
                <h1>Admin Dashboard</h1>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {['stats', 'users', 'clubs'].map(t => (
                    <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setTab(t)}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                ))}
            </div>

            {tab === 'stats' && (
                <div className="stats-grid">
                    {[
                        { label: 'Total Clubs',      number: stats.total_clubs },
                        { label: 'Active Clubs',     number: stats.active_clubs },
                        { label: 'Total Members',    number: stats.total_members },
                        { label: 'Leaders',          number: stats.total_leaders },
                        { label: 'Total Events',     number: stats.total_events },
                        { label: 'Archived Events',  number: stats.archived_events },
                        { label: 'Pending Requests', number: stats.pending_requests },
                    ].map(item => (
                        <div className="stat-card" key={item.label}>
                            <div className="number">{item.number}</div>
                            <div className="label">{item.label}</div>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'users' && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>Name</th><th>Email</th><th>Role</th><th>Change Role</th></tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td><span className="badge badge-active">{u.role}</span></td>
                                    <td>
                                        <select
                                            value={u.role}
                                            onChange={e => handleRoleChange(u.id, e.target.value)}
                                            style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                        >
                                            <option value="member">Member</option>
                                            <option value="leader">Leader</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {tab === 'clubs' && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>Club</th><th>Current Leader</th><th>Assign New Leader</th></tr>
                        </thead>
                        <tbody>
                            {clubs.map(club => (
                                <tr key={club.id}>
                                    <td>{club.name}</td>
                                    <td>{club.leader?.name || 'None'}</td>
                                    <td>
                                        <select
                                            defaultValue=""
                                            onChange={e => handleLeaderChange(club.id, e.target.value)}
                                            style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                        >
                                            <option value="">Select user...</option>
                                            {users.filter(u => u.role !== 'admin').map(u => (
                                                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                                            ))}
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}