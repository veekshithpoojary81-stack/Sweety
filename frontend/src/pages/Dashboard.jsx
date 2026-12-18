import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';

import {
    TrendingUp,
    TrendingDown,
    Activity,
    ClipboardList,
    Plus,
    CalendarDays,
    ArrowRight,
    Droplets,
    Sunrise,
    Sun,
    Sunset,
    Moon,
    Clock3,
    CircleAlert
} from 'lucide-react';

import { AuthContext } from '../context/authContext.js';

import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import api from '../services/api';
import { getTodayDate } from '../utils/dateUtils';

import '../styles/dashboard.css';

function getGreeting() {
    const hour = new Date().getHours();

    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';

    return 'Good evening';
}

function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
        'en-IN',
        {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        }
    );
}

const slotIcons = {
    'Morning (fasting)': Sunrise,
    'After breakfast': Sun,
    'After lunch': Sunset,
    'After dinner': Moon
};

function SlotIcon({ slot }) {
    const Icon = slotIcons[slot] || Clock3;

    return (
        <div className="slot-icon">
            <Icon size={18} />
        </div>
    );
}

export default function Dashboard() {
    const { user } = useContext(AuthContext);

    const [date, setDate] = useState(getTodayDate);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [retryKey, setRetryKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const fetchReport = async () => {
            try {
                const response = await api.get('/reports/daily', {
                    params: { date },
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setReport(response.data);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        'Unable to load glucose readings'
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchReport();

        return () => controller.abort();
    }, [date, retryKey]);

    const handleDateChange = (newDate) => {
        if (
            !newDate ||
            newDate === date ||
            newDate > getTodayDate()
        ) {
            return;
        }

        setLoading(true);
        setError('');
        setReport(null);
        setDate(newDate);
    };

    const handleRetry = () => {
        setLoading(true);
        setError('');
        setRetryKey((previous) => previous + 1);
    };

    const stats = report?.statistics;
    const readings = report?.readings || [];

    const firstName = user?.name?.trim().split(/\s+/)[0] || 'User';

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <header className="dashboard-topbar">
                    <div>
                        <p className="dashboard-eyebrow">
                            OVERVIEW
                        </p>

                        <h1>Dashboard</h1>
                    </div>

                    <Link
                        to="/readings"
                        className="primary-button"
                    >
                        <Plus size={20} />
                        Add Reading
                    </Link>
                </header>

                <section className="welcome-banner">
                    <div className="banner-orb banner-orb-one" />
                    <div className="banner-orb banner-orb-two" />

                    <div className="banner-content">
                        <div className="banner-badge">
                            <Activity size={16} />
                            Personal glucose tracker
                        </div>

                        <h2>
                            {getGreeting()}, {firstName}!
                        </h2>

                        <p>
                            Keep track of your daily readings
                            and discover your glucose trends.
                        </p>

                        <Link
                            to="/reports"
                            className="banner-link"
                        >
                            Explore reports
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div
                        className="banner-illustration"
                        aria-hidden="true"
                    >
                        <div className="banner-ring ring-outer" />
                        <div className="banner-ring ring-inner" />

                        <div className="banner-droplet">
                            <Droplets
                                size={80}
                                strokeWidth={1.5}
                            />
                        </div>

                        <div className="banner-floating-icon">
                            <Activity size={23} />
                        </div>
                    </div>

                    <svg
                        className="banner-waves"
                        viewBox="0 0 1200 120"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M0 70 Q150 10 300 70
                               T600 70 T900 70 T1200 70
                               V120 H0 Z"
                            fill="rgba(94,234,212,0.09)"
                        />

                        <path
                            d="M0 90 Q150 40 300 90
                               T600 90 T900 90 T1200 90
                               V120 H0 Z"
                            fill="rgba(255,255,255,0.06)"
                        />
                    </svg>
                </section>

                <section className="overview-controls">
                    <div>
                        <h2>Glucose overview</h2>

                        <p>
                            {date === getTodayDate()
                                ? 'Today'
                                : formatDate(date)}
                        </p>
                    </div>

                    <div className="date-picker-group">
                        <div className="ocean-date-picker">
                            <CalendarDays size={18} />

                            <input
                                id="dashboard-date"
                                type="date"
                                aria-label="Select date"
                                value={date}
                                max={getTodayDate()}
                                onChange={(event) =>
                                    handleDateChange(event.target.value)
                                }
                            />
                        </div>

                        <button
                            type="button"
                            className="today-button"
                            disabled={date === getTodayDate()}
                            onClick={() =>
                                handleDateChange(getTodayDate())
                            }
                        >
                            Today
                        </button>
                    </div>
                </section>

                {error && (
                    <div className="dashboard-error" role="alert">
                        <CircleAlert size={20} />

                        <span>{error}</span>

                        <button
                            type="button"
                            className="retry-button"
                            onClick={handleRetry}
                        >
                            Try again
                        </button>
                    </div>
                )}

                {loading ? (
                    <div
                        className="dashboard-loading"
                        role="status"
                    >
                        <div className="loading-spinner" />
                        <p>Loading your readings...</p>
                    </div>
                ) : !error && report && (
                    <>
                        <div className="stats-grid">
                            <StatCard
                                title="Maximum Glucose"
                                value={stats?.max}
                                unit="mg/dL"
                                icon={TrendingUp}
                                color="red"
                            />

                            <StatCard
                                title="Minimum Glucose"
                                value={stats?.min}
                                unit="mg/dL"
                                icon={TrendingDown}
                                color="blue"
                            />

                            <StatCard
                                title="Average Glucose"
                                value={
                                    stats?.avg != null
                                        ? stats.avg.toFixed(1)
                                        : null
                                }
                                unit="mg/dL"
                                icon={Activity}
                                color="green"
                            />

                            <StatCard
                                title="Total Readings"
                                value={stats?.count ?? 0}
                                icon={ClipboardList}
                                color="purple"
                            />
                        </div>

                        <section className="content-card">
                            <div className="section-header">
                                <div>
                                    <h2>Daily Glucose Readings</h2>

                                    <p className="section-description">
                                        {formatDate(date)}
                                    </p>
                                </div>

                                <Link
                                    to="/readings"
                                    className="view-all-link"
                                >
                                    View all readings
                                    <ArrowRight size={17} />
                                </Link>
                            </div>

                            {readings.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">
                                        <Droplets size={36} />
                                    </div>

                                    <h3>No readings recorded</h3>

                                    <p>
                                        Add your first glucose reading
                                        for this day to see your
                                        statistics.
                                    </p>

                                    <Link
                                        to="/readings"
                                        className="primary-button"
                                    >
                                        <Plus size={18} />
                                        Add Reading
                                    </Link>
                                </div>
                            ) : (
                                <div className="table-wrapper">
                                    <table className="readings-table">
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>Time Slot</th>
                                                <th>Glucose Level</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {readings.map((reading) => (
                                                <tr key={reading.id}>
                                                    <td>
                                                        {formatDate(
                                                            reading.date
                                                        )}
                                                    </td>

                                                    <td>
                                                        <div className="slot-content">
                                                            <SlotIcon
                                                                slot={reading.slot}
                                                            />

                                                            {reading.slot}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <span className="glucose-value">
                                                            {reading.value}
                                                            {' '}mg/dL
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}