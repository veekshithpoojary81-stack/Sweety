const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const readingRoutes = require('./routes/readingRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

// Trust the configured Nginx reverse proxy
if (process.env.TRUST_PROXY_HOPS === '1') {
    app.set('trust proxy', 1);
}

// Security headers
app.use(helmet({
    strictTransportSecurity:
        process.env.ENABLE_HSTS === 'true'
            ? { maxAge: 31536000 }
            : false
}));

// Restrict browser cross-origin access
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:8080',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:8080'
];

app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Limit JSON request size
app.use(express.json({
    limit: '10kb'
}));

// Prevent caching of private API responses
app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
});

// Limit unsuccessful login attempts
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        message: 'Too many login attempts. Please try again later.'
    }
});

// Limit registration requests
const registrationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: 'Too many registration attempts. Please try again later.'
    }
});

app.post('/api/auth/login', loginLimiter);
app.post('/api/auth/register', registrationLimiter);

// Application routes
app.use('/api/auth', authRoutes);
app.use('/api/readings', readingRoutes);
app.use('/api/reports', reportRoutes);

// Welcome route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to Sweety API'
    });
});

// Database health check
app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');

        return res.status(200).json({
            status: 'healthy',
            database: 'connected'
        });
    } catch {
        return res.status(503).json({
            status: 'unhealthy',
            database: 'disconnected'
        });
    }
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: 'Endpoint not found'
    });
});

// Centralized error handling
app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            message: 'Request body is too large'
        });
    }

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            message: 'Invalid JSON request'
        });
    }

    console.error('Unhandled server error:', error.message);

    return res.status(500).json({
        message: 'Internal server error'
    });
});

module.exports = app;