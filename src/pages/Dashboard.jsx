import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
    const { user } = useAuth();
    const [clubs, setClubs] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [clubsRes, annRes] = await Promise.all([
                    api.get('/clubs'),
                    api.get('/announcements'),
                ]);
                setClubs(clubsRes.data.slice(0, 4));
                setAnnouncements(annRes.data.slice(0, 3));

                // fetch tasks from first club
                if (clubsRes.data.length > 0) {
                    const tasksRes = await api.get(`/clubs/${clubsRes.data[0].id}/tasks`);
                    setTasks(tasksRes.data.slice(0, 5));
                }

                if (user?.role === 'admin') {
                    const statsRes = await api.get('/admin/stats');
                    setStats(statsRes.data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    if (loading) return <div className="page"><p>Loading...</p></div>;

    return (
        <div className="page">
            <div className="page-header">
                <h1>Welcome, {user?.name} 👋</h1>
                <span className="badge badge-active">{user?.role}</span>
            </div>

            {user?.role === 'admin' && stats && (
                <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                    {[
                        { label: 'Total Clubs',      number: stats.total_clubs },
                        { label: 'Active Members',   number: stats.total_members },
                        { label: 'Total Events',     number: stats.total_events },
                        { label: 'Pending Requests', number: stats.pending_requests },
                    ].map(s => (
                        <div className="stat-card" key={s.label}>
                            <div className="number">{s.number}</div>
                            <div className="label">{s.label}</div>
                        </div>
                    ))}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

                <div>
                    <div className="page-header" style={{ marginBottom: '0.8rem' }}>
                        <h2 style={{ fontSize: '1.1rem' }}>Clubs</h2>
                        <Link to="/clubs" className="btn btn-outline" style={{ padding: '4px 12px', fontSize: '0.82rem' }}>
                            View All
                        </Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                        {clubs.length === 0 && (
                            <p style={{ color: '#888', fontSize: '0.9rem' }}>No clubs yet.</p>
                        )}
                        {clubs.map(club => (
                            <Link to={`/clubs/${club.id}`} key={club.id} style={{ textDecoration: 'none' }}>
                                <div className="card" style={{ padding: '0.9rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <h3 style={{ fontSize: '0.95rem' }}>{club.name}</h3>
                                            <p style={{ fontSize: '0.8rem', marginBottom: 0 }}>{club.category}</p>
                                        </div>
                                        <span className="badge badge-active">
                                            {club.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                <div>
                    <div className="page-header" style={{ marginBottom: '0.8rem' }}>
                        <h2 style={{ fontSize: '1.1rem' }}>Latest Announcements</h2>
                        <Link to="/announcements" className="btn btn-outline" style={{ padding: '4px 12px', fontSize: '0.82rem' }}>
                            View All
                        </Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                        {announcements.length === 0 && (
                            <p style={{ color: '#888', fontSize: '0.9rem' }}>No announcements yet.</p>
                        )}
                        {announcements.map(a => (
                            <div className="card" key={a.id} style={{ padding: '0.9rem' }}>
                                <h3 style={{ fontSize: '0.95rem' }}>{a.title}</h3>
                                <p style={{ fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                                    {a.body.length > 80 ? a.body.slice(0, 80) + '...' : a.body}
                                </p>
                                <span style={{ fontSize: '0.75rem', color: '#aaa' }}>
                                    {new Date(a.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                    <div className="page-header" style={{ marginBottom: '0.8rem' }}>
                        <h2 style={{ fontSize: '1.1rem' }}>Recent Tasks</h2>
                        <Link to="/tasks" className="btn btn-outline" style={{ padding: '4px 12px', fontSize: '0.82rem' }}>
                            View All
                        </Link>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Task</th>
                                    <th>Assigned To</th>
                                    <th>Due Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.length === 0 && (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: 'center', color: '#888' }}>No tasks yet.</td>
                                    </tr>
                                )}
                                {tasks.map(task => (
                                    <tr key={task.id}>
                                        <td>{task.title}</td>
                                        <td>{task.assigned_user?.name}</td>
                                        <td>{task.due_date ? new Date(task.due_date).toLocaleDateString() : '—'}</td>
                                        <td>
                                            <span className={`badge ${task.status === 'done' ? 'badge-done' : 'badge-pending'}`}>
                                                {task.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}