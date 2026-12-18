const request = require('supertest');
const app = require('../app');
const pool = require('../config/db');

let token;
let secondToken;
let readingId;

const validReading = {
    date: '2026-12-01',
    slot: 'Morning (fasting)',
    value: 120
};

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
            name: 'Reading Test User',
            email: 'reading@example.com',
            password: 'TestPassword123'
        },
        {
            name: 'Second Test User',
            email: 'second@example.com',
            password: 'TestPassword456'
        }
    ];

    for (const user of users) {
        const registration = await request(app)
            .post('/api/auth/register')
            .send(user);

        expect(registration.status).toBe(201);
    }

    const login = await request(app)
        .post('/api/auth/login')
        .send({
            email: users[0].email,
            password: users[0].password
        });

    expect(login.status).toBe(200);
    token = login.body.token;

    const secondLogin = await request(app)
        .post('/api/auth/login')
        .send({
            email: users[1].email,
            password: users[1].password
        });

    expect(secondLogin.status).toBe(200);
    secondToken = secondLogin.body.token;
});

afterAll(async () => {
    await pool.end();
});

describe('Glucose Reading CRUD API', () => {

    test('Adds a valid glucose reading', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send(validReading);

        expect(response.status).toBe(201);
        expect(response.body.reading.value).toBe(120);

        readingId = response.body.reading.id;
    });

    test('Retrieves all readings for the user', async () => {
        const response = await request(app)
            .get('/api/readings')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.readings).toHaveLength(1);
    });

    test('Retrieves an individual reading', async () => {
        const response = await request(app)
            .get(`/api/readings/${readingId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.reading.id).toBe(readingId);
    });

    test('Updates an existing reading', async () => {
        const response = await request(app)
            .put(`/api/readings/${readingId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...validReading,
                value: 135
            });

        expect(response.status).toBe(200);
        expect(response.body.reading.value).toBe(135);
    });

    test('Rejects duplicate date and time slot', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send(validReading);

        expect(response.status).toBe(409);
    });

    test.each([39, 601, 120.5, '120'])(
        'Rejects invalid glucose value: %s',
        async (value) => {
            const response = await request(app)
                .post('/api/readings')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    ...validReading,
                    slot: 'After lunch',
                    value
                });

            expect(response.status).toBe(400);
        }
    );

    test('Rejects future dates', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...validReading,
                date: '2099-01-01'
            });

        expect(response.status).toBe(400);
    });

    test('Rejects invalid time slots', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...validReading,
                slot: 'Midnight'
            });

        expect(response.status).toBe(400);
    });

    test('Rejects missing required fields', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send({
                date: validReading.date
            });

        expect(response.status).toBe(400);
    });

    test('Rejects invalid calendar dates', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...validReading,
                date: '2026-02-30'
            });

        expect(response.status).toBe(400);
    });

    test('Rejects unauthenticated requests', async () => {
        const response = await request(app)
            .get('/api/readings');

        expect(response.status).toBe(401);
    });

    test('Does not expose another user readings', async () => {
        const response = await request(app)
            .get('/api/readings')
            .set('Authorization', `Bearer ${secondToken}`);

        expect(response.status).toBe(200);
        expect(response.body.readings).toHaveLength(0);
    });

    test('Prevents access to another user reading', async () => {
        const response = await request(app)
            .get(`/api/readings/${readingId}`)
            .set('Authorization', `Bearer ${secondToken}`);

        expect(response.status).toBe(404);
    });

    test('Prevents editing another user reading', async () => {
        const response = await request(app)
            .put(`/api/readings/${readingId}`)
            .set('Authorization', `Bearer ${secondToken}`)
            .send({
                ...validReading,
                value: 200
            });

        expect(response.status).toBe(404);
    });

    test('Prevents deleting another user reading', async () => {
        const response = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set('Authorization', `Bearer ${secondToken}`);

        expect(response.status).toBe(404);
    });

    test('Allows the owner to delete a reading', async () => {
        const response = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
    });

    test('Returns 404 for a deleted reading', async () => {
        const response = await request(app)
            .get(`/api/readings/${readingId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(404);
    });
});
describe('Glucose Reading Boundary Validation', () => {

    const boundaryDate = '2026-11-20';
    let firstReadingId;

    test('Accepts minimum glucose value of 40', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send({
                date: boundaryDate,
                slot: 'Morning (fasting)',
                value: 40
            });

        expect(response.status).toBe(201);
        expect(response.body.reading.value).toBe(40);

        firstReadingId = response.body.reading.id;
    });

    test('Accepts maximum glucose value of 600', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send({
                date: boundaryDate,
                slot: 'After breakfast',
                value: 600
            });

        expect(response.status).toBe(201);
        expect(response.body.reading.value).toBe(600);
    });

    test('Allows four different slots on the same date', async () => {
        for (const slot of ['After lunch', 'After dinner']) {
            const response = await request(app)
                .post('/api/readings')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    date: boundaryDate,
                    slot,
                    value: 130
                });

            expect(response.status).toBe(201);
        }

        const report = await request(app)
            .get('/api/reports/daily')
            .query({ date: boundaryDate })
            .set('Authorization', `Bearer ${token}`);

        expect(report.status).toBe(200);
        expect(report.body.statistics.count).toBe(4);
    });

    test('Prevents a fifth reading on the same date', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${token}`)
            .send({
                date: boundaryDate,
                slot: 'After dinner',
                value: 150
            });

        expect(response.status).toBe(409);
    });

    test('Rejects updates that create duplicate slots', async () => {
        const response = await request(app)
            .put(`/api/readings/${firstReadingId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                date: boundaryDate,
                slot: 'After breakfast',
                value: 100
            });

        expect(response.status).toBe(409);
    });

    test('Rejects invalid glucose values during updates', async () => {
        const response = await request(app)
            .put(`/api/readings/${firstReadingId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                date: boundaryDate,
                slot: 'Morning (fasting)',
                value: 700
            });

        expect(response.status).toBe(400);
    });

    test('Allows different users to use the same date and slot', async () => {
        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${secondToken}`)
            .send({
                date: boundaryDate,
                slot: 'Morning (fasting)',
                value: 120
            });

        expect(response.status).toBe(201);
    });
});

describe('Glucose Reading Pagination', () => {

    const getPage = (query = {}, authToken = token) => {
        return request(app)
            .get('/api/readings')
            .query(query)
            .set('Authorization', `Bearer ${authToken}`);
    };

    beforeAll(async () => {
        await pool.query('TRUNCATE readings RESTART IDENTITY');

        for (let day = 1; day <= 25; day++) {
            const response = await request(app)
                .post('/api/readings')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    date: `2026-11-${String(day).padStart(2, '0')}`,
                    slot: 'Morning (fasting)',
                    value: 100 + day
                });

            expect(response.status).toBe(201);
        }

        const response = await request(app)
            .post('/api/readings')
            .set('Authorization', `Bearer ${secondToken}`)
            .send({
                date: '2026-11-25',
                slot: 'Morning (fasting)',
                value: 200
            });

        expect(response.status).toBe(201);
    });

    test('Uses default pagination settings', async () => {
        const response = await getPage();

        expect(response.status).toBe(200);
        expect(response.body.page).toBe(1);
        expect(response.body.limit).toBe(20);
        expect(response.body.readings).toHaveLength(20);
    });

    test('Supports a custom page limit', async () => {
        const response = await getPage({
            page: 1,
            limit: 5
        });

        expect(response.status).toBe(200);
        expect(response.body.readings).toHaveLength(5);
    });

    test('Returns the correct readings on the second page', async () => {
        const response = await getPage({
            page: 2,
            limit: 5
        });

        expect(response.status).toBe(200);
        expect(response.body.page).toBe(2);

        expect(
            response.body.readings.map(reading => reading.date)
        ).toEqual([
            '2026-11-20',
            '2026-11-19',
            '2026-11-18',
            '2026-11-17',
            '2026-11-16'
        ]);
    });

    test('Returns the correct total record count', async () => {
        const response = await getPage({
            page: 1,
            limit: 5
        });

        expect(response.status).toBe(200);
        expect(response.body.count).toBe(25);
    });

    test('Calculates the correct number of pages', async () => {
        const response = await getPage({
            page: 1,
            limit: 10
        });

        expect(response.status).toBe(200);
        expect(response.body.totalPages).toBe(3);
    });

    test('Returns remaining readings on the last page', async () => {
        const response = await getPage({
            page: 3,
            limit: 10
        });

        expect(response.status).toBe(200);
        expect(response.body.readings).toHaveLength(5);
    });

    test('Returns an empty array for an unavailable page', async () => {
        const response = await getPage({
            page: 100,
            limit: 20
        });

        expect(response.status).toBe(200);
        expect(response.body.readings).toHaveLength(0);
        expect(response.body.count).toBe(25);
    });

    test.each([0, -1, 1.5, 'abc'])(
        'Rejects invalid page: %s',
        async (page) => {
            const response = await getPage({ page });

            expect(response.status).toBe(400);
        }
    );

    test.each([0, -5, 2.5, 'abc', 101])(
        'Rejects invalid limit: %s',
        async (limit) => {
            const response = await getPage({ limit });

            expect(response.status).toBe(400);
        }
    );

    test('Preserves user data isolation during pagination', async () => {
        const response = await getPage(
            { page: 1, limit: 20 },
            secondToken
        );

        expect(response.status).toBe(200);
        expect(response.body.count).toBe(1);
        expect(response.body.totalPages).toBe(1);
        expect(response.body.readings).toHaveLength(1);
        expect(response.body.readings[0].value).toBe(200);
    });

    test('Rejects unauthenticated pagination requests', async () => {
        const response = await request(app)
            .get('/api/readings?page=1&limit=20');

        expect(response.status).toBe(401);
    });

});