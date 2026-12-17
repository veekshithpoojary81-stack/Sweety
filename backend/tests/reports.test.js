const request = require('supertest');
const app = require('../app');
const pool = require('../config/db');

let token;
let secondToken;

const testReadings = [
    {
        date: '2026-12-01',
        slot: 'Morning (fasting)',
        value: 100
    },
    {
        date: '2026-12-10',
        slot: 'After breakfast',
        value: 140
    },
    {
        date: '2026-12-15',
        slot: 'Morning (fasting)',
        value: 110
    },
    {
        date: '2026-12-15',
        slot: 'After lunch',
        value: 155
    },
    {
        date: '2026-12-16',
        slot: 'After dinner',
        value: 180
    },
    {
        date: '2026-11-01',
        slot: 'Morning (fasting)',
        value: 90
    },
    {
        date: '2026-11-30',
        slot: 'After dinner',
        value: 150
    },
    {
        date: '2025-12-31',
        slot: 'After lunch',
        value: 125
    }
];

beforeAll(async () => {
    const result = await pool.query(
        'SELECT current_database() AS name'
    );

    if (result.rows[0].name !== 'sweety_test') {
        throw new Error('Unsafe database: tests aborted');
    }

    await pool.query(
        'TRUNCATE readings, users RESTART IDENTITY CASCADE'
    );

    const users = [
        {
            name: 'Report Test User',
            email: 'reports@example.com',
            password: 'TestPassword123'
        },
        {
            name: 'Second Report User',
            email: 'reports2@example.com',
            password: 'TestPassword456'
        }
    ];

    const tokens = [];

    for (const user of users) {
        const registration = await request(app)
            .post('/api/auth/register')
            .send(user);

        expect(registration.status).toBe(201);

        const login = await request(app)
            .post('/api/auth/login')
            .send({
                email: user.email,
                password: user.password
            });

        expect(login.status).toBe(200);
        tokens.push(login.body.token);
    }

    [token, secondToken] = tokens;

    for (const reading of testReadings) {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send(reading);

        expect(response.status).toBe(201);
    }
});

afterAll(async () => {
    await pool.end();
});

describe('Glucose Reports API', () => {

    test('Calculates daily statistics correctly', async () => {
        const response = await request(app)
            .get('/api/reports/daily')
            .query({ date: '2026-12-15' })
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body.statistics).toEqual({
            max: 155,
            min: 110,
            avg: 132.5,
            count: 2
        });

        expect(response.body.readings).toHaveLength(2);
    });

    test('Returns daily readings in slot order', async () => {
        const response = await request(app)
            .get('/api/reports/daily')
            .query({ date: '2026-12-15' })
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(
            response.body.readings.map(reading => reading.slot)
        ).toEqual([
            'Morning (fasting)',
            'After lunch'
        ]);
    });

    test('Calculates month-to-date statistics correctly', async () => {
        const response = await request(app)
            .get('/api/reports/mtd')
            .query({ date: '2026-12-15' })
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.startDate).toBe('2026-12-01');
        expect(response.body.endDate).toBe('2026-12-15');

        expect(response.body.statistics).toEqual({
            max: 155,
            min: 100,
            avg: 126.3,
            count: 4
        });
    });

    test('Excludes readings after the selected MTD date', async () => {
        const response = await request(app)
            .get('/api/reports/mtd')
            .query({ date: '2026-12-15' })
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(
            response.body.readings.every(
                reading => reading.date <= '2026-12-15'
            )
        ).toBe(true);

        expect(response.body.readings).toHaveLength(4);
    });

    test('Returns the entire previous calendar month', async () => {
        const response = await request(app)
            .get('/api/reports/monthly')
            .query({ date: '2026-12-15' })
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.startDate).toBe('2026-11-01');
        expect(response.body.endDate).toBe('2026-11-30');

        expect(response.body.statistics).toEqual({
            max: 150,
            min: 90,
            avg: 120,
            count: 2
        });
    });

    test('Handles previous month across year boundaries', async () => {
        const response = await request(app)
            .get('/api/reports/monthly')
            .query({ date: '2026-01-15' })
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.startDate).toBe('2025-12-01');
        expect(response.body.endDate).toBe('2025-12-31');
        expect(response.body.statistics.count).toBe(1);
    });

    test('Handles February in a leap year', async () => {
        const response = await request(app)
            .get('/api/reports/monthly')
            .query({ date: '2024-03-15' })
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.startDate).toBe('2024-02-01');
        expect(response.body.endDate).toBe('2024-02-29');
    });

    test.each(['daily', 'mtd', 'monthly'])(
        'Returns empty statistics for %s report',
        async (type) => {
            const response = await request(app)
                .get(`/api/reports/${type}`)
                .query({ date: '2024-06-15' })
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);

            expect(response.body.statistics).toEqual({
                max: null,
                min: null,
                avg: null,
                count: 0
            });

            expect(response.body.readings).toHaveLength(0);
            expect(response.body.message).toBeTruthy();
        }
    );

    test.each(['daily', 'mtd', 'monthly'])(
        'Protects user privacy in %s report',
        async (type) => {
            const response = await request(app)
                .get(`/api/reports/${type}`)
                .query({ date: '2026-12-15' })
                .set('Authorization', `Bearer ${secondToken}`);

            expect(response.status).toBe(200);
            expect(response.body.statistics.count).toBe(0);
            expect(response.body.readings).toHaveLength(0);
        }
    );

    test('Rejects reports without authentication', async () => {
        const response = await request(app)
            .get('/api/reports/daily')
            .query({ date: '2026-12-15' });

        expect(response.status).toBe(401);
    });

    test.each([
        'invalid-date',
        '2026-02-30',
        '2099-01-01'
    ])(
        'Rejects invalid report date: %s',
        async (date) => {
            const response = await request(app)
                .get('/api/reports/daily')
                .query({ date })
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(400);
        }
    );

    test('Rejects reports without a selected date', async () => {
        const response = await request(app)
            .get('/api/reports/daily')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(400);
    });
});