import { useContext, useState } from 'react';
import { NavLink } from 'react-router-dom';

import {
    Droplets,
    LayoutDashboard,
    ClipboardList,
    ChartNoAxesCombined,
    LogOut,
    Menu,
    X,
    ChevronRight
} from 'lucide-react';

import { AuthContext } from '../context/authContext.js';

import '../styles/sidebar.css';

const navigationItems = [
    {
        name: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard
    },
    {
        name: 'My Readings',
        path: '/readings',
        icon: ClipboardList
    },
    {
        name: 'Reports',
        path: '/reports',
        icon: ChartNoAxesCombined
    }
];

export default function Sidebar() {
    const { user, logout } = useContext(AuthContext);

    const [menuOpen, setMenuOpen] = useState(false);

    const initials = user?.name
        ?.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join('') || 'U';

    return (
        <>
            <header className="ocean-mobile-header">
                <div className="ocean-mobile-brand">
                    <Droplets size={27} />
                    <span>Sweety</span>
                </div>

                <button
                    type="button"
                    className="ocean-menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={
                        menuOpen ? 'Close navigation' : 'Open navigation'
                    }
                    aria-expanded={menuOpen}
                    aria-controls="ocean-sidebar"
                >
                    {menuOpen ? <X size={25} /> : <Menu size={25} />}
                </button>
            </header>

            {menuOpen && (
                <button
                    type="button"
                    className="ocean-overlay"
                    aria-label="Close menu"
                    onClick={() => setMenuOpen(false)}
                />
            )}

            <aside
                id="ocean-sidebar"
                className={`ocean-sidebar ${menuOpen ? 'open' : ''}`}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                        setMenuOpen(false);
                    }
                }}
            >
                <div className="ocean-sidebar-top">
                    <div className="ocean-sidebar-brand">
                        <div className="ocean-sidebar-logo">
                            <Droplets size={29} />
                        </div>

                        <div>
                            <h1>Sweety</h1>
                            <p>Glucose Tracker</p>
                        </div>

                        <button
                            type="button"
                            className="ocean-close-button"
                            onClick={() => setMenuOpen(false)}
                            aria-label="Close navigation"
                        >
                            <X size={22} />
                        </button>
                    </div>
                </div>

                <div className="ocean-divider" />

                <div className="ocean-navigation-section">
                    <p className="ocean-menu-label">
                        MAIN MENU
                    </p>

                    <nav
                        className="ocean-navigation"
                        aria-label="Main navigation"
                    >
                        {navigationItems.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `ocean-nav-item ${
                                            isActive ? 'active' : ''
                                        }`
                                    }
                                >
                                    <div className="ocean-nav-icon">
                                        <Icon size={21} />
                                    </div>

                                    <span>{item.name}</span>

                                    <ChevronRight
                                        size={17}
                                        className="ocean-nav-arrow"
                                    />
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                <div className="ocean-sidebar-bottom">
                    <div className="ocean-divider" />

                    <p className="ocean-menu-label">
                        MY ACCOUNT
                    </p>

                    <div className="ocean-profile">
                        <div className="ocean-avatar">
                            {initials}
                        </div>

                        <div className="ocean-profile-info">
                            <strong title={user?.name}>
                                {user?.name}
                            </strong>

                            <p title={user?.email}>
                                {user?.email}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="ocean-logout"
                        onClick={logout}
                    >
                        <LogOut size={19} />
                        <span>Sign out</span>
                    </button>

                    <div className="ocean-sidebar-footer">
                        Sweety · Glucose Tracker
                    </div>
                </div>
            </aside>
        </>
    );
}