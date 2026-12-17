import { useState, useEffect } from 'react';
import MonthlyChart from '../components/MonthlyChart';

import {
    TrendingUp,
    TrendingDown,
    Activity,
    ClipboardList,
    CalendarDays
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import { getReport } from '../services/reportService';
import { getTodayDate } from '../utils/dateUtils';

import '../styles/dashboard.css';
import '../styles/reports.css';

const REPORT_TYPES = [
    { value: 'daily', label: 'Daily Report' },
    { value: 'mtd', label: 'Month-to-Date' },
    { value: 'monthly', label: 'Monthly Report' }
];

export default function Reports() {
    const [date, setDate] = useState(getTodayDate);
    const [reportType, setReportType] = useState('daily');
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
                const data = await getReport(
                    reportType,
                    date,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setReport(data);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        'Unable to load report'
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
    }, [reportType, date]);

    const stats = report?.statistics;
    const readings = report?.readings || [];

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <h1>Glucose Reports</h1>
                        <p>
                            Review your blood glucose history
                            and trends.
                        </p>
                    </div>
                </header>

                <section className="content-card report-controls">
                    <div className="report-tabs">
                        {REPORT_TYPES.map((type) => (
                            <button
                                key={type.value}
                                className={
                                    reportType === type.value
                                        ? 'report-tab active'
                                        : 'report-tab'
                                }
                                aria-pressed={
                                    reportType === type.value
                                }
                                onClick={() =>
                                    setReportType(type.value)
                                }
                            >
                                {type.label}
                            </button>
                        ))}
                    </div>

                    <div className="date-section">
                        <label htmlFor="report-date">
                            Select date
                        </label>

                        <input
                            id="report-date"
                            type="date"
                            value={date}
                            max={getTodayDate()}
                            onChange={(e) => {
                                if (e.target.value) {
                                    setDate(e.target.value);
                                }
                            }}
                        />
                    </div>

                    <p className="report-description">
                        {reportType === 'daily' &&
                            'View readings for the selected date.'}

                        {reportType === 'mtd' &&
                            'View readings from the first day of the month through the selected date.'}

                        {reportType === 'monthly' &&
                            'View readings for the entire previous calendar month.'}
                    </p>
                </section>

                {error && (
                    <div className="dashboard-error" role="alert">
                        {error}
                    </div>
                )}

                {loading ? (
                    <p role="status">Loading report...</p>
                ) : !error && report && (
                    <>
                        <div className="report-period">
                            <CalendarDays size={20} />

                            <span>
                                {reportType === 'daily'
                                    ? report.date
                                    : `${report.startDate} to ${report.endDate}`}
                            </span>
                        </div>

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

                        {reportType === 'monthly' && (
                            <MonthlyChart readings={readings} />
                        )}

                        <section className="content-card">
                            <div className="section-header">
                                <h2>Report Details</h2>
                            </div>

                            {readings.length === 0 ? (
                                <div className="empty-state">
                                    <ClipboardList size={40} />

                                    <h3>No readings available</h3>

                                    <p>
                                        No glucose readings were
                                        recorded during this period.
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
                                                    <td>
                                                        {reading.date}
                                                    </td>

                                                    <td>
                                                        {reading.slot}
                                                    </td>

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