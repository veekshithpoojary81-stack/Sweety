const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env'),
    quiet: true
});

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'sweety_test';
process.env.JWT_SECRET = 'sweety-automated-testing-secret';
process.env.JWT_EXPIRES_IN = '1h';