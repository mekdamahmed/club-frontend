import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Tasks() {
    const { user } = useAuth();
    const [clubs, setClubs] = useState([]);
    const [selectedClub, setSelectedClub] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [clubMembers, setClubMembers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ title: '', description: '', assigned_to: '', due_date: '' });

    useEffect(() => {
        api.get('/clubs').then(res => {
            setClubs(res.data);
            if (res.data.length > 0) {
                selectClub(res.data[0]);
            }
        });
    }, []);

    const selectClub = async (club) => {
        setSelectedClub(club);
        const [tasksRes, membersRes] = await Promise.all([
            api.get(`/clubs/${club.id}/tasks`),
            api.get(`/clubs/${club.id}/members`),
        ]);
        setTasks(tasksRes.data);
        setClubMembers(membersRes.data);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        await api.post(`/clubs/${selectedClub.id}/tasks`, form);
        setShowModal(false);
        setForm({ title: '', description: '', assigned_to: '', due_date: '' });
        const res = await api.get(`/clubs/${selectedClub.id}/tasks`);
        setTasks(res.data);
    };

    const handleComplete = async (taskId) => {
        await api.patch(`/tasks/${taskId}/complete`);
        const res = await api.get(`/clubs/${selectedClub.id}/tasks`);
        setTasks(res.data);
    };

    const handleDelete = async (taskId) => {
        if (!confirm('Delete this task?')) return;
        await api.delete(`/tasks/${taskId}`);
        const res = await api.get(`/clubs/${selectedClub.id}/tasks`);
        setTasks(res.data);
    };

    return (
        <div className="page">
            <div className="page-header">
                <h1>Tasks</h1>
                {(user?.role === 'admin') && selectedClub && (
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        + New Task
                    </button>
                )}
            </div>

            {/* club selector */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {clubs.map(club => (
                    <button
                        key={club.id}
                        className={`btn ${selectedClub?.id === club.id ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => selectClub(club)}
                    >
                        {club.name}
                    </button>
                ))}
            </div>

            {selectedClub && (
                <>
                    <div style={{ marginBottom: '1rem', color: '#888', fontSize: '0.9rem' }}>
                        Showing tasks for: <strong style={{ color: '#1a1a2e' }}>{selectedClub.name}</strong>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Assigned To</th>
                                    <th>Due Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map(task => (
                                    <tr key={task.id}>
                                        <td>
                                            <div>{task.title}</div>
                                            {task.description && (
                                                <div style={{ fontSize: '0.78rem', color: '#aaa' }}>{task.description}</div>
                                            )}
                                        </td>
                                        <td>{task.assigned_user?.name}</td>
                                        <td>{task.due_date ? new Date(task.due_date).toLocaleDateString() : '—'}</td>
                                        <td>
                                            <span className={`badge ${task.status === 'done' ? 'badge-done' : 'badge-pending'}`}>
                                                {task.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                                                {task.status !== 'done' && (
                                                    <button className="btn btn-success"
                                                        style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                                        onClick={() => handleComplete(task.id)}>
                                                        Done
                                                    </button>
                                                )}
                                                {user?.role === 'admin' && (
                                                    <button className="btn btn-danger"
                                                        style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                                        onClick={() => handleDelete(task.id)}>
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {tasks.length === 0 && (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', color: '#888' }}>
                                            No tasks for this club.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>New Task — {selectedClub?.name}</h3>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label>Title</label>
                                <input type="text" value={form.title}
                                    onChange={e => setForm({ ...form, title: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea value={form.description}
                                    onChange={e => setForm({ ...form, description: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Assign To</label>
                                <select value={form.assigned_to}
                                    onChange={e => setForm({ ...form, assigned_to: e.target.value })} required>
                                    <option value="">Select member...</option>
                                    {clubMembers.map(cm => (
                                        <option key={cm.user_id} value={cm.user_id}>
                                            {cm.user?.name} ({cm.role})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Due Date</label>
                                <input type="date" value={form.due_date}
                                    onChange={e => setForm({ ...form, due_date: e.target.value })} />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary"
                                    onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}