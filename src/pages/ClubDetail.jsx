import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ClubDetail() {
    const { id } = useParams();
    const { user } = useAuth();

    const [club, setClub] = useState(null);
    const [events, setEvents] = useState([]);
    const [archivedEvents, setArchivedEvents] = useState([]);
    const [requests, setRequests] = useState([]);
    const [clubMembers, setClubMembers] = useState([]);
    const [tab, setTab] = useState('events');

    const [showEventModal, setShowEventModal] = useState(false);
    const [eventForm, setEventForm] = useState({ title: '', description: '', event_date: '', location: '' });

    const [showAttendanceModal, setShowAttendanceModal] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [attendance, setAttendance] = useState([]);

    // -------------------- fetch --------------------
    const fetchAll = async () => {
        try {
            const [clubRes, eventsRes, archivedRes, membersRes] = await Promise.all([
                api.get(`/clubs/${id}`),
                api.get(`/clubs/${id}/events`),
                api.get(`/clubs/${id}/archived-events`),
                api.get(`/clubs/${id}/members`),
            ]);
            setClub(clubRes.data);
            setEvents(eventsRes.data);
            setArchivedEvents(archivedRes.data);
            setClubMembers(membersRes.data);

            if (user?.role === 'admin') {
                const reqRes = await api.get(`/clubs/${id}/requests`);
                setRequests(reqRes.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { fetchAll(); }, [id]);

    // -------------------- events --------------------
    const handleCreateEvent = async (e) => {
        e.preventDefault();
        await api.post(`/clubs/${id}/events`, eventForm);
        setShowEventModal(false);
        setEventForm({ title: '', description: '', event_date: '', location: '' });
        fetchAll();
    };

    const handleArchive = async (eventId) => {
        await api.patch(`/events/${eventId}/archive`);
        fetchAll();
    };

    const handleUnarchive = async (eventId) => {
        await api.patch(`/events/${eventId}/unarchive`);
        fetchAll();
    };

    const handleDeleteEvent = async (eventId) => {
        if (!confirm('Delete this event?')) return;
        await api.delete(`/clubs/${id}/events/${eventId}`);
        fetchAll();
    };

    // -------------------- attendance --------------------
    const openAttendance = async (event) => {
        setSelectedEvent(event);
        const res = await api.get(`/events/${event.id}/attendance`);
        setAttendance(res.data.attendance || []);
        setShowAttendanceModal(true);
    };

    const markAttendance = async (userId, attended) => {
        await api.post(`/events/${selectedEvent.id}/attendance`, {
            user_id: userId,
            attended: attended,
        });
        const res = await api.get(`/events/${selectedEvent.id}/attendance`);
        setAttendance(res.data.attendance || []);
    };

    // -------------------- members --------------------
    const handleRoleChange = async (userId, newRole) => {
        try {
            await api.patch(`/clubs/${id}/members/${userId}/role`, { role: newRole });
            fetchAll();
        } catch (err) {
            alert(err.response?.data?.message || 'Error updating role');
        }
    };

    const handleRemoveMember = async (userId) => {
        if (!confirm('Remove this member from the club?')) return;
        try {
            await api.delete(`/clubs/${id}/members/${userId}`);
            fetchAll();
        } catch (err) {
            alert(err.response?.data?.message || 'Cannot remove this member');
        }
    };

    // -------------------- requests --------------------
    const handleApprove = async (requestId) => {
        await api.patch(`/clubs/${id}/requests/${requestId}/approve`);
        fetchAll();
    };

    const handleReject = async (requestId) => {
        await api.patch(`/clubs/${id}/requests/${requestId}/reject`);
        fetchAll();
    };

    // -------------------- render --------------------
    if (!club) return <div className="page"><p>Loading...</p></div>;

    const canManage = user?.role === 'admin';

    const tabs = [
        { key: 'events',   label: `Events (${events.length})` },
        { key: 'archived', label: `Archived (${archivedEvents.length})` },
        { key: 'members',  label: `Members (${clubMembers.length})` },
    ];
    if (canManage) tabs.push({ key: 'requests', label: `Requests (${requests.length})` });

    return (
        <div className="page">

            {/* header */}
            <div className="page-header">
                <div>
                    <h1>{club.name}</h1>
                    <p style={{ color: '#888', marginTop: '0.3rem' }}>
                        {club.description} &nbsp;•&nbsp; Leader: <strong>{club.leader?.name || 'None'}</strong>
                    </p>
                </div>
                <span className="badge badge-active">{club.category}</span>
            </div>

            {/* tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {tabs.map(t => (
                    <button key={t.key}
                        className={`btn ${tab === t.key ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setTab(t.key)}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ---- ACTIVE EVENTS ---- */}
            {tab === 'events' && (
                <>
                    {canManage && (
                        <div style={{ marginBottom: '1rem' }}>
                            <button className="btn btn-primary" onClick={() => setShowEventModal(true)}>
                                + New Event
                            </button>
                        </div>
                    )}
                    <div className="cards-grid">
                        {events.map(event => (
                            <div className="card" key={event.id}>
                                <h3>{event.title}</h3>
                                <p>{event.description}</p>
                                <p style={{ fontSize: '0.82rem', color: '#888' }}>📅 {new Date(event.event_date).toLocaleDateString()}</p>
                                <p style={{ fontSize: '0.82rem', color: '#888' }}>📍 {event.location || 'TBD'}</p>
                                <div className="card-actions" style={{ marginTop: '0.8rem' }}>
                                    <button className="btn btn-outline" onClick={() => openAttendance(event)}>
                                        Attendance
                                    </button>
                                    {canManage && (
                                        <>
                                            <button className="btn btn-secondary" onClick={() => handleArchive(event.id)}>
                                                Archive
                                            </button>
                                            <button className="btn btn-danger" onClick={() => handleDeleteEvent(event.id)}>
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                        {events.length === 0 && <p style={{ color: '#888' }}>No active events.</p>}
                    </div>
                </>
            )}

            {/* ---- ARCHIVED EVENTS ---- */}
            {tab === 'archived' && (
                <div className="cards-grid">
                    {archivedEvents.map(event => (
                        <div className="card" key={event.id} style={{ opacity: 0.8 }}>
                            <h3>{event.title}</h3>
                            <p>{event.description}</p>
                            <p style={{ fontSize: '0.82rem', color: '#888' }}>📅 {new Date(event.event_date).toLocaleDateString()}</p>
                            <p style={{ fontSize: '0.82rem', color: '#888' }}>📍 {event.location || 'TBD'}</p>
                            <div className="card-actions" style={{ marginTop: '0.8rem' }}>
                                <button className="btn btn-outline" onClick={() => openAttendance(event)}>
                                    Attendance
                                </button>
                                {canManage && (
                                    <button className="btn btn-success" onClick={() => handleUnarchive(event.id)}>
                                        Restore
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                    {archivedEvents.length === 0 && <p style={{ color: '#888' }}>No archived events.</p>}
                </div>
            )}

            {/* ---- MEMBERS ---- */}
            {tab === 'members' && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Club Role</th>
                                {canManage && <th>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {clubMembers.map(cm => (
                                <tr key={cm.id}>
                                    <td>{cm.user?.name}</td>
                                    <td>{cm.user?.email}</td>
                                    <td>
                                        <span className={`badge ${cm.role === 'leader' ? 'badge-approved' : 'badge-active'}`}>
                                            {cm.role}
                                        </span>
                                    </td>
                                    {canManage && (
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                                {cm.role !== 'leader' && (
                                                    <button className="btn btn-success"
                                                        style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                                        onClick={() => handleRoleChange(cm.user_id, 'leader')}>
                                                        Make Leader
                                                    </button>
                                                )}
                                                {cm.role === 'leader' && (
                                                    <button className="btn btn-secondary"
                                                        style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                                        onClick={() => handleRoleChange(cm.user_id, 'member')}>
                                                        Remove Leader
                                                    </button>
                                                )}
                                                <button className="btn btn-danger"
                                                    style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                                    onClick={() => handleRemoveMember(cm.user_id)}>
                                                    Kick
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {clubMembers.length === 0 && (
                                <tr><td colSpan="4" style={{ textAlign: 'center', color: '#888' }}>No members yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ---- REQUESTS ---- */}
            {tab === 'requests' && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>Member</th><th>Status</th><th>Actions</th></tr>
                        </thead>
                        <tbody>
                            {requests.map(req => (
                                <tr key={req.id}>
                                    <td>{req.user?.name}</td>
                                    <td><span className={`badge badge-${req.status}`}>{req.status}</span></td>
                                    <td>
                                        {req.status === 'pending' && (
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button className="btn btn-success" onClick={() => handleApprove(req.id)}>
                                                    Approve
                                                </button>
                                                <button className="btn btn-danger" onClick={() => handleReject(req.id)}>
                                                    Reject
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {requests.length === 0 && (
                                <tr><td colSpan="3" style={{ textAlign: 'center', color: '#888' }}>No requests.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ---- CREATE EVENT MODAL ---- */}
            {showEventModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Create New Event</h3>
                        <form onSubmit={handleCreateEvent}>
                            <div className="form-group">
                                <label>Title</label>
                                <input type="text" value={eventForm.title}
                                    onChange={e => setEventForm({ ...eventForm, title: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea value={eventForm.description}
                                    onChange={e => setEventForm({ ...eventForm, description: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>Date</label>
                                <input type="datetime-local" value={eventForm.event_date}
                                    onChange={e => setEventForm({ ...eventForm, event_date: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>Location</label>
                                <input type="text" value={eventForm.location}
                                    onChange={e => setEventForm({ ...eventForm, location: e.target.value })} />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary"
                                    onClick={() => setShowEventModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ---- ATTENDANCE MODAL ---- */}
            {showAttendanceModal && selectedEvent && (
                <div className="modal-overlay">
                    <div className="modal" style={{ maxWidth: '560px' }}>
                        <h3>Attendance — {selectedEvent.title}</h3>
                        <div className="table-wrap" style={{ marginTop: '1rem', boxShadow: 'none' }}>
                            <table>
                                <thead>
                                    <tr><th>Member</th><th>Status</th>{canManage && <th>Mark</th>}</tr>
                                </thead>
                                <tbody>
                                    {clubMembers.map(cm => {
                                        const record = attendance.find(a => a.user_id === cm.user_id);
                                        return (
                                            <tr key={cm.id}>
                                                <td>{cm.user?.name}</td>
                                                <td>
                                                    {record ? (
                                                        <span className={`badge ${record.attended ? 'badge-approved' : 'badge-rejected'}`}>
                                                            {record.attended ? 'Present' : 'Absent'}
                                                        </span>
                                                    ) : (
                                                        <span className="badge badge-pending">Not marked</span>
                                                    )}
                                                </td>
                                                {canManage && (
                                                    <td>
                                                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                                                            <button className="btn btn-success"
                                                                style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                                                onClick={() => markAttendance(cm.user_id, true)}>
                                                                Present
                                                            </button>
                                                            <button className="btn btn-danger"
                                                                style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                                                onClick={() => markAttendance(cm.user_id, false)}>
                                                                Absent
                                                            </button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                    {clubMembers.length === 0 && (
                                        <tr><td colSpan="3" style={{ textAlign: 'center', color: '#888' }}>No members.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowAttendanceModal(false)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}