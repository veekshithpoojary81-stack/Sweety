require('dotenv').config({ quiet: true });

const requiredVariables = [
    'DB_HOST',
    'DB_PORT',
    'DB_NAME',
    'DB_USER',
    'DB_PASSWORD',
    'JWT_SECRET',
    'JWT_EXPIRES_IN'
];

const missingVariables = requiredVariables.filter(
    (variable) => !process.env[variable]?.trim()
);

if (missingVariables.length > 0) {
    console.error(
        'Missing environment variables:',
        missingVariables.join(', ')
    );

    process.exit(1);
}

if (Buffer.byteLength(process.env.JWT_SECRET, 'utf8') < 32) {
    console.error(
        'JWT_SECRET must contain at least 32 bytes'
    );

    process.exit(1);
}

const app = require('./app');

const PORT = Number(process.env.PORT || 5000);

if (
    !Number.isInteger(PORT) ||
    PORT < 1 ||
    PORT > 65535
) {
    console.error('Invalid server port');
    process.exit(1);
}

app.listen(PORT, () => {
    console.log(`Sweety API running on port ${PORT}`);
});