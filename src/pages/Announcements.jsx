import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Announcements() {
    const [announcements, setAnnouncements] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ title: '', body: '' });
    const { user } = useAuth();

    const fetchAnnouncements = async () => {
        const res = await api.get('/announcements');
        setAnnouncements(res.data);
    };

    useEffect(() => { fetchAnnouncements(); }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/announcements', form);
            setShowModal(false);
            setForm({ title: '', body: '' });
            fetchAnnouncements();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this announcement?')) return;
        await api.delete(`/announcements/${id}`);
        fetchAnnouncements();
    };

    return (
        <div className="page">
            <div className="page-header">
                <h1>Announcements</h1>
                {(user?.role === 'admin' || user?.role === 'leader') && (
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        + New Announcement
                    </button>
                )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {announcements.map(a => (
                    <div className="card" key={a.id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <h3>{a.title}</h3>
                                <p style={{ marginTop: '0.4rem' }}>{a.body}</p>
                                <p style={{ fontSize: '0.8rem', color: '#aaa', marginTop: '0.5rem' }}>
                                    By {a.user?.name} • {new Date(a.created_at).toLocaleDateString()}
                                    {a.club && ` • ${a.club.name}`}
                                </p>
                            </div>
                            {user?.role === 'admin' && (
                                <button className="btn btn-danger" onClick={() => handleDelete(a.id)}>
                                    Delete
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                {announcements.length === 0 && (
                    <p style={{ textAlign: 'center', color: '#888', marginTop: '3rem' }}>No announcements yet.</p>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>New Announcement</h3>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    value={form.title}
                                    onChange={e => setForm({ ...form, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Body</label>
                                <textarea
                                    value={form.body}
                                    onChange={e => setForm({ ...form, body: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">Post</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}