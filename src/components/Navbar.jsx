import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await api.post('/logout');
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <Link to="/dashboard">UniClubs</Link>
            </div>
            <div className="navbar-links">
                <Link to="/clubs">Clubs</Link>
                <Link to="/announcements">Announcements</Link>
                <Link to="/tasks">Tasks</Link>
                {user?.role === 'admin' && (
                    <Link to="/admin">Admin</Link>
                )}
            </div>
            <div className="navbar-user">
                <span>{user?.name}</span>
                <span className="role-badge">{user?.role}</span>
                <button onClick={handleLogout}>Logout</button>
            </div>
        </nav>
    );
}