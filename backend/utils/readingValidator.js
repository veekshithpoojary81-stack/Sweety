const VALID_SLOTS = [
    'Morning (fasting)',
    'After breakfast',
    'After lunch',
    'After dinner'
];

// Return today's date in the server's local timezone
const getTodayDate = () => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

// Validate dates for both readings and reports
const validateDate = (date) => {
    if (!date) {
        return 'Date is required';
    }

    if (
        typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return 'Date must be in YYYY-MM-DD format';
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);

    if (
        date.startsWith('0000-') ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        return 'Invalid date';
    }

    if (date > getTodayDate()) {
        return 'Future dates are not allowed';
    }

    return null;
};

// Validate blood glucose reading data
const validateReading = (data) => {
    const { date, slot, value } = data || {};

    if (
        !date ||
        !slot ||
        value === undefined ||
        value === null
    ) {
        return 'Date, slot and glucose value are required';
    }

    const dateError = validateDate(date);

    if (dateError) {
        return dateError;
    }

    if (!VALID_SLOTS.includes(slot)) {
        return 'Invalid reading slot';
    }

    if (!Number.isInteger(value)) {
        return 'Glucose value must be an integer';
    }

    if (value < 40 || value > 600) {
        return 'Glucose value must be between 40 and 600 mg/dL';
    }

    return null;
};

module.exports = {
    validateDate,
    validateReading,
    VALID_SLOTS
};