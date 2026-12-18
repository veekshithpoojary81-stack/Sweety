import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, ClipboardList } from 'lucide-react';

import Sidebar from '../components/Sidebar';
import ReadingForm from '../components/ReadingForm';

import {
    getReadings,
    addReading,
    updateReading,
    deleteReading
} from '../services/readingService';

import '../styles/dashboard.css';
import '../styles/readings.css';

export default function Readings() {
    const [readings, setReadings] = useState([]);
    const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(0);
const [totalCount, setTotalCount] = useState(0);

const limit = 20;
    const [showForm, setShowForm] = useState(false);
    const [editingReading, setEditingReading] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [refreshKey, setRefreshKey] = useState(0);

const fetchReadings = () => {
    setLoading(true);
    setError('');
    setRefreshKey((previous) => previous + 1);
};

useEffect(() => {
    let active = true;

    getReadings(page, limit)
        .then((data) => {
            if (!active) return;

            const lastPage = Math.max(1, data.totalPages);

            if (page > lastPage) {
                setPage(lastPage);
                return;
            }

            setReadings(data.readings);
            setTotalCount(data.count);
            setTotalPages(data.totalPages);
            setLoading(false);
        })
        .catch((error) => {
            if (!active) return;

            setError(
                error.response?.data?.message ||
                'Unable to load readings'
            );

            setLoading(false);
        });

    return () => {
        active = false;
    };
}, [page, limit, refreshKey]);

const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;

    setLoading(true);
    setError('');
    setPage(newPage);
};

    const handleAdd = () => {
        setEditingReading(null);
        setSuccess('');
        setShowForm(true);
    };

    const handleEdit = (reading) => {
        setEditingReading(reading);
        setSuccess('');
        setShowForm(true);
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingReading(null);
    };

    const handleSave = async (readingData) => {
        if (editingReading) {
            await updateReading(editingReading.id, readingData);
            setSuccess('Reading updated successfully');
        } else {
            await addReading(readingData);
            setSuccess('Reading added successfully');
        }

        handleCancel();
       fetchReadings();
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this reading?'
        );

        if (!confirmed) return;

        setError('');
        setSuccess('');
        setDeletingId(id);

        try {
            await deleteReading(id);

            if (editingReading?.id === id) {
                handleCancel();
            }

            setSuccess('Reading deleted successfully');
           fetchReadings();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to delete reading'
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <h1>My Readings</h1>
                        <p>Manage your blood glucose records.</p>
                    </div>

                    <button
                        className="primary-button"
                        onClick={handleAdd}
                        disabled={showForm}
                    >
                        <Plus size={20} />
                        Add Reading
                    </button>
                </header>

                {error && (
                    <div className="dashboard-error" role="alert">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="success-message" role="status">
                        {success}
                    </div>
                )}

                {showForm && (
                    <ReadingForm
                        key={editingReading?.id ?? 'new'}
                        reading={editingReading}
                        onSubmit={handleSave}
                        onCancel={handleCancel}
                    />
                )}

                <section className="content-card">
                    <div className="section-header">
                        <h2>Glucose History</h2>

                        <span className="reading-count">
                            {totalCount} readings
                        </span>
                    </div>

                    {loading ? (
                        <p role="status">Loading readings...</p>
                    ) : error && readings.length === 0 ? (
                        <button
                            className="secondary-button"
                            onClick={fetchReadings}
                        >
                            Try Again
                        </button>
                    ) : readings.length === 0 ? (
                        <div className="empty-state">
                            <ClipboardList size={40} />
                            <h3>No readings available</h3>
                            <p>Add your first glucose reading.</p>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table className="readings-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Time Slot</th>
                                        <th>Glucose Level</th>
                                        <th>Actions</th>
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

                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        className="edit-button"
                                                        onClick={() =>
                                                            handleEdit(reading)
                                                        }
                                                        disabled={
                                                            showForm ||
                                                            deletingId !== null
                                                        }
                                                        aria-label="Edit reading"
                                                        title="Edit reading"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="delete-button"
                                                        onClick={() =>
                                                            handleDelete(reading.id)
                                                        }
                                                        disabled={
                                                            showForm ||
                                                            deletingId !== null
                                                        }
                                                        aria-label="Delete reading"
                                                        title="Delete reading"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {!loading && !error && totalCount > 0 && (
    <div className="pagination-container">
        <p className="pagination-info">
            Showing {(page - 1) * limit + 1}–
            {Math.min(page * limit, totalCount)} of {totalCount} readings
        </p>

        <div className="pagination-controls">
            <button
                className="pagination-button"
                onClick={() => handlePageChange(page - 1)}
                disabled={
                    page <= 1 ||
                    showForm ||
                    deletingId !== null
                }
            >
                Previous
            </button>

            <span className="pagination-page">
                Page {page} of {totalPages}
            </span>

            <button
                className="pagination-button"
                onClick={() => handlePageChange(page + 1)}
                disabled={
                    page >= totalPages ||
                    showForm ||
                    deletingId !== null
                }
            >
                Next
            </button>
        </div>
    </div>
)}
                </section>
            </main>
        </div>
    );
}