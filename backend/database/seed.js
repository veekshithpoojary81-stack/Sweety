const bcrypt = require('bcrypt');
const { randomBytes } = require('crypto');
const pool = require('../config/db');

const DEMO_NAME = 'Sweety Demo User';
const DEMO_EMAIL = 'demo@sweety.example';

const seedDatabase = async () => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Generate a unique demo password
        const demoPassword = randomBytes(16).toString('hex');
        const passwordHash = await bcrypt.hash(demoPassword, 12);

        // Create the demo account without overwriting existing users
        const userResult = await client.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO NOTHING
             RETURNING id`,
            [DEMO_NAME, DEMO_EMAIL, passwordHash]
        );

        if (userResult.rows.length === 0) {
            await client.query('ROLLBACK');

            console.log('Demo account already exists.');
            console.log('Existing account and readings left unchanged.');
            return;
        }

        const userId = userResult.rows[0].id;

        // Generate sample readings from the beginning of
        // the previous calendar month through today
        const readingsResult = await client.query(
            `WITH calendar AS (
                SELECT
                    (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')
                    ::date AS today
             ),
             dates AS (
                SELECT
                    today - day_number AS reading_date
                FROM calendar
                CROSS JOIN LATERAL generate_series(
                    0,
                    today - (
                        date_trunc('month', today::timestamp)
                        - INTERVAL '1 month'
                    )::date
                ) AS days(day_number)
             ),
             slots AS (
                SELECT *
                FROM (
                    VALUES
                        ('Morning (fasting)', 85, 30),
                        ('After breakfast', 110, 45),
                        ('After lunch', 120, 50),
                        ('After dinner', 105, 45)
                ) AS data(slot, base_value, variation)
             )
             INSERT INTO readings (
                user_id,
                reading_date,
                slot,
                value
             )
             SELECT
                $1,
                dates.reading_date,
                slots.slot,
                slots.base_value
                    + FLOOR(RANDOM() * slots.variation)::integer
             FROM dates
             CROSS JOIN slots
             ON CONFLICT (user_id, reading_date, slot)
             DO NOTHING
             RETURNING id`,
            [userId]
        );

        await client.query('COMMIT');

        console.log('----------------------------------------');
        console.log('Sweety database seeded successfully');
        console.log('----------------------------------------');
        console.log(`Demo user: ${DEMO_NAME}`);
        console.log(`Email: ${DEMO_EMAIL}`);
        console.log(`Password: ${demoPassword}`);
        console.log(`Readings created: ${readingsResult.rowCount}`);
        console.log('----------------------------------------');
        console.log('Save the generated demo password.');
        console.log('All readings are synthetic demonstration data.');

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Database seeding failed:', error.message);
        process.exitCode = 1;

    } finally {
        client.release();
    }
};

seedDatabase()
    .catch((error) => {
        console.error('Database connection failed:', error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());