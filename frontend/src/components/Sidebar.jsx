import { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import {
    Droplets,
    LayoutDashboard,
    ClipboardList,
    ChartNoAxesCombined,
    LogOut
} from 'lucide-react';

import { AuthContext } from '../context/authContext.js';

export default function Sidebar() {
    const { user, logout } = useContext(AuthContext);

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <Droplets size={32} />
                <h1>Sweety</h1>
            </div>

            <p className="sidebar-subtitle">
                Blood Glucose Tracker
            </p>

            <nav className="sidebar-nav">
                <NavLink to="/dashboard">
                    <LayoutDashboard size={20} />
                    Dashboard
                </NavLink>

                <NavLink to="/readings">
                    <ClipboardList size={20} />
                    My Readings
                </NavLink>

                <NavLink to="/reports">
                    <ChartNoAxesCombined size={20} />
                    Reports
                </NavLink>
            </nav>

            <div className="sidebar-bottom">
                <div className="sidebar-user">
                    <div className="user-avatar">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{user?.name}</strong>
                        <p>{user?.email}</p>
                    </div>
                </div>

                <button
                    className="logout-button"
                    onClick={logout}
                >
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </aside>
    );
}