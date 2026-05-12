import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Clubs() {
    const [clubs, setClubs] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', description: '', category: '' });
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    const fetchClubs = async () => {
        try {
            const res = await api.get('/clubs');
            setClubs(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchClubs(); }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/clubs', form);
            setShowModal(false);
            setForm({ name: '', description: '', category: '' });
            fetchClubs();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this club?')) return;
        try {
            await api.delete(`/clubs/${id}`);
            fetchClubs();
        } catch (err) {
            console.error(err);
        }
    };

    const handleJoinRequest = async (clubId) => {
        try {
            await api.post(`/clubs/${clubId}/requests`);
            alert('Request sent successfully!');
        } catch (err) {
            alert(err.response?.data?.message || 'Already requested');
        }
    };

    if (loading) return <div className="page"><p>Loading...</p></div>;

    return (
        <div className="page">
            <div className="page-header">
                <h1>Clubs</h1>
                {(user?.role === 'admin' || user?.role === 'leader') && (
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        + New Club
                    </button>
                )}
            </div>

            <div className="cards-grid">
                {clubs.map(club => (
                    <div className="card" key={club.id}>
                        <h3>{club.name}</h3>
                        <p>{club.description || 'No description'}</p>
                        <p style={{ fontSize: '0.8rem', color: '#888' }}>
                            Category: {club.category}
                        </p>
                        <div className="card-actions">
                            <Link to={`/clubs/${club.id}`} className="btn btn-secondary">
                                View
                            </Link>
                            {user?.role === 'member' && (
                                <button className="btn btn-outline" onClick={() => handleJoinRequest(club.id)}>
                                    Request Join
                                </button>
                            )}
                            {user?.role === 'admin' && (
                                <button className="btn btn-danger" onClick={() => handleDelete(club.id)}>
                                    Delete
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {clubs.length === 0 && (
                <div style={{ textAlign: 'center', color: '#888', marginTop: '3rem' }}>
                    No clubs found.
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Create New Club</h3>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label>Club Name</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={form.description}
                                    onChange={e => setForm({ ...form, description: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <input
                                    type="text"
                                    value={form.category}
                                    onChange={e => setForm({ ...form, category: e.target.value })}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}