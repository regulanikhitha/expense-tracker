import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Receipt,
    TrendingUp,
    PieChart,
    BarChart3,
    LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    const navItems = [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/expenses', label: 'Expenses', icon: <Receipt size={20} /> },
        { path: '/income', label: 'Income', icon: <TrendingUp size={20} /> },
        { path: '/budgets', label: 'Budgets', icon: <PieChart size={20} /> },
        { path: '/reports', label: 'Reports', icon: <BarChart3 size={20} /> },
    ];

    return (
        <aside className="sidebar">
            <div className="flex items-center gap-4 mb-8">
                <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold'
                }}>ET</div>
                <h1 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Tracker</h1>
            </div>

            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    >
                        {item.icon}
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <button
                onClick={handleLogout}
                className="nav-link"
                style={{ marginTop: 'auto', border: 'none', background: 'none', cursor: 'pointer', width: '100%' }}
            >
                <LogOut size={20} />
                <span>Logout</span>
            </button>
        </aside>
    );
};

export default Sidebar;
