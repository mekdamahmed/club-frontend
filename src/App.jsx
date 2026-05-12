import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Clubs from './pages/Clubs';
import ClubDetail from './pages/ClubDetail';
import Announcements from './pages/Announcements';
import Tasks from './pages/Tasks';
import AdminStats from './pages/AdminStats';
import './styles/app.css';

function Layout({ children }) {
    return (
        <>
            <Navbar />
            <main>{children}</main>
        </>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <Layout><Dashboard /></Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/clubs" element={
                        <ProtectedRoute>
                            <Layout><Clubs /></Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/clubs/:id" element={
                        <ProtectedRoute>
                            <Layout><ClubDetail /></Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/announcements" element={
                        <ProtectedRoute>
                            <Layout><Announcements /></Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/tasks" element={
                        <ProtectedRoute>
                            <Layout><Tasks /></Layout>
                        </ProtectedRoute>
                    } />

                    <Route path="/admin" element={
                        <ProtectedRoute role="admin">
                            <Layout><AdminStats /></Layout>
                        </ProtectedRoute>
                    } />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}