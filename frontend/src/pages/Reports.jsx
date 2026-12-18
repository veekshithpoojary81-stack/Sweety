import { useState, useEffect } from 'react';

import {
    TrendingUp,
    TrendingDown,
    Activity,
    ClipboardList,
    CalendarDays,
    CalendarRange,
    CalendarCheck,
    ChartNoAxesCombined,
    FileText,
    CircleAlert
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import MonthlyChart from '../components/MonthlyChart';

import { getReport } from '../services/reportService';
import { getTodayDate } from '../utils/dateUtils';

import '../styles/dashboard.css';
import '../styles/reports.css';

const REPORT_TYPES = [
    {
        value: 'daily',
        label: 'Daily Report',
        icon: CalendarCheck,
        description: 'View glucose readings for a selected day.'
    },
    {
        value: 'mtd',
        label: 'Month-to-Date',
        icon: CalendarDays,
        description:
            'View readings from the first day of the month through the selected date.'
    },
    {
        value: 'monthly',
        label: 'Monthly Report',
        icon: CalendarRange,
        description:
            'Explore glucose trends from the entire previous calendar month.'
    }
];

function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
        'en-IN',
        {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        }
    );
}

export default function Reports() {
    const [date, setDate] = useState(getTodayDate);
    const [reportType, setReportType] = useState('daily');

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [retryKey, setRetryKey] = useState(0);

    const selectedReport = REPORT_TYPES.find(
        (type) => type.value === reportType
    );

    useEffect(() => {
        const controller = new AbortController();

        const fetchReport = async () => {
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
    }, [reportType, date, retryKey]);

    const resetReport = () => {
        setLoading(true);
        setError('');
        setReport(null);
    };

    const handleReportChange = (type) => {
        if (type === reportType) return;

        resetReport();
        setReportType(type);
    };

    const handleDateChange = (newDate) => {
        if (
            !newDate ||
            newDate === date ||
            newDate > getTodayDate()
        ) {
            return;
        }

        resetReport();
        setDate(newDate);
    };

    const handleRetry = () => {
        resetReport();
        setRetryKey((previous) => previous + 1);
    };

    const stats = report?.statistics;
    const readings = report?.readings || [];

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <header className="dashboard-topbar">
                    <div>
                        <p className="dashboard-eyebrow">
                            ANALYTICS
                        </p>

                        <h1>Glucose Reports</h1>
                    </div>
                </header>

                <section className="report-hero">
                    <div className="report-hero-orb" />

                    <div className="report-hero-content">
                        <div className="report-hero-badge">
                            <Activity size={16} />
                            Glucose analytics
                        </div>

                        <h2>Understand your trends</h2>

                        <p>
                            Explore your glucose history with
                            detailed statistics and interactive
                            monthly reports.
                        </p>
                    </div>

                    <div
                        className="report-hero-graphic"
                        aria-hidden="true"
                    >
                        <ChartNoAxesCombined
                            size={85}
                            strokeWidth={1.4}
                        />
                    </div>
                </section>

                <section className="content-card report-controls">
                    <div className="report-filter-header">
                        <div>
                            <h2>Report preferences</h2>

                            <p>
                                Choose a report type and date.
                            </p>
                        </div>

                        <div className="ocean-date-picker">
                            <CalendarDays size={18} />

                            <input
                                id="report-date"
                                type="date"
                                aria-label="Select report date"
                                value={date}
                                max={getTodayDate()}
                                onChange={(event) =>
                                    handleDateChange(event.target.value)
                                }
                            />
                        </div>
                    </div>

                    <div
                        className="report-tabs"
                        role="group"
                        aria-label="Report type"
                    >
                        {REPORT_TYPES.map((type) => {
                            const Icon = type.icon;

                            return (
                                <button
                                    type="button"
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
                                        handleReportChange(type.value)
                                    }
                                >
                                    <Icon size={19} />
                                    {type.label}
                                </button>
                            );
                        })}
                    </div>

                    <p
                        className="report-description"
                        key={reportType}
                    >
                        {selectedReport.description}
                    </p>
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

                        <p>Preparing your report...</p>
                    </div>
                ) : !error && report && (
                    <div
                        className="report-results"
                        key={`${reportType}-${date}`}
                    >
                        <div className="report-period">
                            <div className="period-icon">
                                <CalendarRange size={21} />
                            </div>

                            <div>
                                <span className="period-label">
                                    REPORT PERIOD
                                </span>

                                <h3>
                                    {reportType === 'daily'
                                        ? formatDate(report.date)
                                        : `${formatDate(
                                            report.startDate
                                        )} – ${formatDate(
                                            report.endDate
                                        )}`}
                                </h3>
                            </div>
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

                        {reportType === 'monthly' &&
                            readings.length > 0 && (
                                <MonthlyChart
                                    readings={readings}
                                    startDate={report.startDate}
                                    endDate={report.endDate}
                                />
                            )}

                        <section className="content-card">
                            <div className="section-header">
                                <div className="report-table-heading">
                                    <div className="report-table-icon">
                                        <FileText size={21} />
                                    </div>

                                    <div>
                                        <h2>Report Details</h2>

                                        <p className="section-description">
                                            Recorded glucose measurements
                                        </p>
                                    </div>
                                </div>

                                <span className="report-count">
                                    {readings.length}{' '}
                                    {readings.length === 1
                                        ? 'reading'
                                        : 'readings'}
                                </span>
                            </div>

                            {readings.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">
                                        <ClipboardList size={35} />
                                    </div>

                                    <h3>No readings available</h3>

                                    <p>
                                        No glucose readings were
                                        recorded during this period.
                                        Try selecting another date.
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
                                                        {formatDate(
                                                            reading.date
                                                        )}
                                                    </td>

                                                    <td>
                                                        {reading.slot}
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
                    </div>
                )}
            </main>
        </div>
    );
}