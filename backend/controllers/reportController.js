const pool = require('../config/db');
const { calculateStatistics } = require('../utils/reportUtils');
const { validateDate } = require('../utils/readingValidator');

// Retrieve authenticated user's readings within a date range
const fetchReportReadings = async (userId, startDate, endDate) => {
    const result = await pool.query(
        `SELECT id,
                reading_date::text AS date,
                slot,
                value
         FROM readings
         WHERE user_id = $1
           AND reading_date BETWEEN $2 AND $3
         ORDER BY reading_date ASC,
            CASE slot
                WHEN 'Morning (fasting)' THEN 1
                WHEN 'After breakfast' THEN 2
                WHEN 'After lunch' THEN 3
                WHEN 'After dinner' THEN 4
            END`,
        [userId, startDate, endDate]
    );

    return result.rows;
};

// Calculate the previous calendar month's boundaries
const getPreviousMonthRange = (date) => {
    const currentMonth = new Date(
        `${date.slice(0, 7)}-01T00:00:00Z`
    );

    const previousMonthEnd = new Date(currentMonth);
    previousMonthEnd.setUTCDate(0);

    const previousMonthStart = new Date(previousMonthEnd);
    previousMonthStart.setUTCDate(1);

    return {
        startDate: previousMonthStart
            .toISOString()
            .slice(0, 10),

        endDate: previousMonthEnd
            .toISOString()
            .slice(0, 10)
    };
};

// Daily glucose report
const getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;
        const userId = req.user.id;

        const validationError = validateDate(date);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const readings = await fetchReportReadings(
            userId,
            date,
            date
        );

        return res.status(200).json({
            reportType: 'daily',
            date,
            statistics: calculateStatistics(readings),
            readings,
            message: readings.length === 0
                ? 'No readings available for this date'
                : 'Daily report generated successfully'
        });

    } catch (error) {
        console.error('Daily report error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// Month-to-date glucose report
const getMTDReport = async (req, res) => {
    try {
        const { date } = req.query;
        const userId = req.user.id;

        const validationError = validateDate(date);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const startDate = `${date.slice(0, 7)}-01`;

        const readings = await fetchReportReadings(
            userId,
            startDate,
            date
        );

        return res.status(200).json({
            reportType: 'mtd',
            startDate,
            endDate: date,
            statistics: calculateStatistics(readings),
            readings,
            message: readings.length === 0
                ? 'No readings available for this period'
                : 'Month-to-date report generated successfully'
        });

    } catch (error) {
        console.error('MTD report error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

// Previous calendar month glucose report
const getMonthlyReport = async (req, res) => {
    try {
        const { date } = req.query;
        const userId = req.user.id;

        const validationError = validateDate(date);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        if (date.startsWith('0001-01-')) {
            return res.status(400).json({
                message: 'Previous month is outside the supported date range'
            });
        }

        const { startDate, endDate } =
            getPreviousMonthRange(date);

        const readings = await fetchReportReadings(
            userId,
            startDate,
            endDate
        );

        return res.status(200).json({
            reportType: 'monthly',
            startDate,
            endDate,
            statistics: calculateStatistics(readings),
            readings,
            message: readings.length === 0
                ? 'No readings available for this month'
                : 'Monthly report generated successfully'
        });

    } catch (error) {
        console.error('Monthly report error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getDailyReport,
    getMTDReport,
    getMonthlyReport
};