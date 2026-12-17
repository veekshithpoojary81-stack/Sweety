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
    const [showForm, setShowForm] = useState(false);
    const [editingReading, setEditingReading] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fetchReadings = async () => {
        setLoading(true);
        setError('');

        try {
            const data = await getReadings();
            setReadings(data.readings);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to load readings'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
    let active = true;

    getReadings()
        .then((data) => {
            if (active) {
                setReadings(data.readings);
            }
        })
        .catch((error) => {
            if (active) {
                setError(
                    error.response?.data?.message ||
                    'Unable to load readings'
                );
            }
        })
        .finally(() => {
            if (active) {
                setLoading(false);
            }
        });

    return () => {
        active = false;
    };
}, []);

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
        await fetchReadings();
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
            await fetchReadings();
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
                            {readings.length} readings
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
                </section>
            </main>
        </div>
    );
}