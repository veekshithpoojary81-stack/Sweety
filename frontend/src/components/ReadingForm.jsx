import { useState } from 'react';
import { getTodayDate } from '../utils/dateUtils';

const SLOTS = [
    'Morning (fasting)',
    'After breakfast',
    'After lunch',
    'After dinner'
];

export default function ReadingForm({
    reading,
    onSubmit,
    onCancel
}) {
    const [date, setDate] = useState(
        reading?.date || getTodayDate()
    );

    const [slot, setSlot] = useState(
        reading?.slot || ''
    );

    const [value, setValue] = useState(
        reading?.value ?? ''
    );

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        const glucoseValue = Number(value);

        if (!date || !slot || value === '') {
            setError('All fields are required');
            return;
        }

        if (date > getTodayDate()) {
            setError('Future dates are not allowed');
            return;
        }

        if (!SLOTS.includes(slot)) {
            setError('Please select a valid time slot');
            return;
        }

        if (!Number.isInteger(glucoseValue)) {
            setError('Glucose value must be a whole number');
            return;
        }

        if (glucoseValue < 40 || glucoseValue > 600) {
            setError(
                'Glucose value must be between 40 and 600 mg/dL'
            );
            return;
        }

        setLoading(true);

        try {
            await onSubmit({
                date,
                slot,
                value: glucoseValue
            });
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to save reading. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="content-card reading-form-card">
            <h2>
                {reading ? 'Edit Reading' : 'Add New Reading'}
            </h2>

            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            <form
                className="reading-form"
                onSubmit={handleSubmit}
                noValidate
            >
                <div className="form-group">
                    <label htmlFor="reading-date">
                        Reading Date
                    </label>

                    <input
                        id="reading-date"
                        type="date"
                        value={date}
                        max={getTodayDate()}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="reading-slot">
                        Time Slot
                    </label>

                    <select
                        id="reading-slot"
                        value={slot}
                        onChange={(e) => setSlot(e.target.value)}
                        required
                    >
                        <option value="">
                            Select time slot
                        </option>

                        {SLOTS.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="glucose-value">
                        Glucose Level (mg/dL)
                    </label>

                    <input
                        id="glucose-value"
                        type="number"
                        min="40"
                        max="600"
                        step="1"
                        placeholder="Enter glucose value"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        required
                    />

                    <small>
                        Accepted range: 40–600 mg/dL
                    </small>
                </div>

                <div className="form-actions">
                    <button
                        type="button"
                        className="secondary-button"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={loading}
                    >
                        {loading
                            ? 'Saving...'
                            : reading
                                ? 'Update Reading'
                                : 'Save Reading'}
                    </button>
                </div>
            </form>
        </section>
    );
}