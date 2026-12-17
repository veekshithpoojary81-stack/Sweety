const pool = require('../config/db');
const { calculateStatistics } = require('../utils/reportUtils');
const { validateReading } = require('../utils/readingValidator');

const getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;
        const userId = req.user.id;

        const validationError = validateReading({
            date,
            slot: 'Morning (fasting)',
            value: 100
        });

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const result = await pool.query(
            `SELECT id, reading_date::text AS date,
                    slot, value
             FROM readings
             WHERE user_id = $1 AND reading_date = $2
             ORDER BY CASE slot
                WHEN 'Morning (fasting)' THEN 1
                WHEN 'After breakfast' THEN 2
                WHEN 'After lunch' THEN 3
                WHEN 'After dinner' THEN 4
             END`,
            [userId, date]
        );

        const readings = result.rows;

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

const getMTDReport = async (req, res) => {
    try {
        const { date } = req.query;
        const userId = req.user.id;

        const validationError = validateReading({
            date,
            slot: 'Morning (fasting)',
            value: 100
        });

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const startDate = `${date.slice(0, 7)}-01`;

        const result = await pool.query(
            `SELECT id, reading_date::text AS date,
                    slot, value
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
            [userId, startDate, date]
        );

        const readings = result.rows;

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

const getMonthlyReport = async (req, res) => {
    try {
        const { date } = req.query;
        const userId = req.user.id;

        const validationError = validateReading({
            date,
            slot: 'Morning (fasting)',
            value: 100
        });

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const currentMonth = new Date(
            `${date.slice(0, 7)}-01T00:00:00Z`
        );

        const previousMonthEnd = new Date(currentMonth);
        previousMonthEnd.setUTCDate(0);

        const previousMonthStart = new Date(previousMonthEnd);
        previousMonthStart.setUTCDate(1);

        const startDate = previousMonthStart
            .toISOString().slice(0, 10);

        const endDate = previousMonthEnd
            .toISOString().slice(0, 10);

        const result = await pool.query(
            `SELECT id, reading_date::text AS date,
                    slot, value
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

        const readings = result.rows;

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