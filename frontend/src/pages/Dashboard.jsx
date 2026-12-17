import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import {
    TrendingUp,
    TrendingDown,
    Activity,
    ClipboardList,
    Plus
} from 'lucide-react';

import { AuthContext } from '../context/authContext.js';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import api from '../services/api';
import { getTodayDate } from '../utils/dateUtils';
import '../styles/dashboard.css';

export default function Dashboard() {
    const { user } = useContext(AuthContext);

    const [date, setDate] = useState(getTodayDate());
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const fetchReport = async () => {
            setLoading(true);
            setError('');
            setReport(null);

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
    }, [date]);

    const stats = report?.statistics;
    const readings = report?.readings || [];

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <h1>Welcome, {user?.name}</h1>
                        <p>Here is your blood glucose overview.</p>
                    </div>

                    <Link to="/readings" className="primary-button">
                        <Plus size={20} />
                        Add Reading
                    </Link>
                </header>

                <section className="date-section">
                    <label htmlFor="dashboard-date">
                        Select date
                    </label>

                    <input
                        id="dashboard-date"
                        type="date"
                        value={date}
                        max={getTodayDate()}
                        onChange={(e) => {
                            if (e.target.value) {
                                setDate(e.target.value);
                            }
                        }}
                    />
                </section>

                {error && (
                    <div className="dashboard-error" role="alert">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p role="status">Loading your readings...</p>
                ) : !error && (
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
                                value={stats?.avg != null
                                    ? stats.avg.toFixed(1)
                                    : null}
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
                                <h2>Daily Glucose Readings</h2>

                                <Link to="/readings">
                                    View all readings
                                </Link>
                            </div>

                            {readings.length === 0 ? (
                                <div className="empty-state">
                                    <ClipboardList size={40} />
                                    <h3>No readings available</h3>
                                    <p>
                                        Add a glucose reading to
                                        start tracking your progress.
                                    </p>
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
                                                    <td>{reading.date}</td>
                                                    <td>{reading.slot}</td>
                                                    <td>
                                                        <span className="glucose-value">
                                                            {reading.value} mg/dL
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