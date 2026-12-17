const pool = require('../config/db');
const { validateReading } = require('../utils/readingValidator');

const addReading = async (req, res) => {
    try {
        const validationError = validateReading(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const { date, slot, value } = req.body;
        const userId = req.user.id;

        const result = await pool.query(
            `INSERT INTO readings
                (user_id, reading_date, slot, value)
             VALUES ($1, $2, $3, $4)
             RETURNING id, user_id,
                       reading_date::text AS date,
                       slot, value, created_at, updated_at`,
            [userId, date, slot, value]
        );

        return res.status(201).json({
            message: 'Reading added successfully',
            reading: result.rows[0]
        });

    } catch (error) {
        if (
            error.code === '23505' &&
            error.constraint === 'unique_daily_slot'
        ) {
            return res.status(409).json({
                message: 'A reading already exists for this date and slot'
            });
        }

        console.error('Add reading error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

const getReadings = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT id,
                    reading_date::text AS date,
                    slot, value,
                    created_at, updated_at
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC,
                CASE slot
                    WHEN 'Morning (fasting)' THEN 1
                    WHEN 'After breakfast' THEN 2
                    WHEN 'After lunch' THEN 3
                    WHEN 'After dinner' THEN 4
                END`,
            [userId]
        );

        return res.status(200).json({
            count: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        console.error('Get readings error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

const getReadingById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
            return res.status(400).json({
                message: 'Invalid reading ID'
            });
        }

        const result = await pool.query(
            `SELECT id, reading_date::text AS date,
                    slot, value, created_at, updated_at
             FROM readings
             WHERE id = $1 AND user_id = $2`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Reading not found'
            });
        }

        return res.status(200).json({
            reading: result.rows[0]
        });

    } catch (error) {
        console.error('Get reading error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

const updateReading = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
            return res.status(400).json({
                message: 'Invalid reading ID'
            });
        }

        const validationError = validateReading(req.body);

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const { date, slot, value } = req.body;

        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 slot = $2,
                 value = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4 AND user_id = $5
             RETURNING id, reading_date::text AS date,
                       slot, value, created_at, updated_at`,
            [date, slot, value, id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Reading not found'
            });
        }

        return res.status(200).json({
            message: 'Reading updated successfully',
            reading: result.rows[0]
        });

    } catch (error) {
        if (
            error.code === '23505' &&
            error.constraint === 'unique_daily_slot'
        ) {
            return res.status(409).json({
                message: 'A reading already exists for this date and slot'
            });
        }

        console.error('Update reading error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

const deleteReading = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
            return res.status(400).json({
                message: 'Invalid reading ID'
            });
        }

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id, reading_date::text AS date,
                       slot, value`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Reading not found'
            });
        }

        return res.status(200).json({
            message: 'Reading deleted successfully',
            reading: result.rows[0]
        });

    } catch (error) {
        console.error('Delete reading error:', error.message);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

module.exports = {
    addReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
};