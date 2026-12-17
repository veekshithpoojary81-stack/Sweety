const request = require('supertest');
const bcrypt = require('bcrypt');

const app = require('../app');
const pool = require('../config/db');

const testUser = {
    name: 'Automated Test User',
    email: 'automated@example.com',
    password: 'TestPassword123'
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
});

afterAll(async () => {
    await pool.end();
});

describe('Authentication API', () => {

    test('Registers a new user successfully', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        expect(response.status).toBe(201);
        expect(response.body.user.email).toBe(testUser.email);
        expect(response.body.user.password_hash).toBeUndefined();
    });

    test('Stores a hashed password instead of plaintext', async () => {
        const result = await pool.query(
            'SELECT password_hash FROM users WHERE email = $1',
            [testUser.email]
        );

        const hash = result.rows[0].password_hash;

        expect(hash).not.toBe(testUser.password);

        expect(
            await bcrypt.compare(testUser.password, hash)
        ).toBe(true);
    });

    test('Rejects duplicate email registration', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        expect(response.status).toBe(409);
    });

    test('Rejects invalid email addresses', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                ...testUser,
                email: 'invalid-email'
            });

        expect(response.status).toBe(400);
    });

    test('Rejects weak passwords', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                ...testUser,
                email: 'weak@example.com',
                password: '123'
            });

        expect(response.status).toBe(400);
    });

    test('Logs in with valid credentials', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(response.status).toBe(200);
        expect(response.body.token).toBeTruthy();
        expect(response.body.user.email).toBe(testUser.email);
    });

    test('Rejects incorrect passwords', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: 'WrongPassword123'
            });

        expect(response.status).toBe(401);
    });

    test('Allows access with a valid JWT', async () => {
        const login = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: testUser.password
            });

        const response = await request(app)
            .get('/api/auth/me')
            .set(
                'Authorization',
                `Bearer ${login.body.token}`
            );

        expect(response.status).toBe(200);
        expect(response.body.userId).toBeDefined();
    });

    test('Rejects requests without a JWT', async () => {
        const response = await request(app)
            .get('/api/auth/me');

        expect(response.status).toBe(401);
    });

    test('Rejects invalid JWT tokens', async () => {
        const response = await request(app)
            .get('/api/auth/me')
            .set('Authorization', 'Bearer invalid-token');

        expect(response.status).toBe(401);
    });
});