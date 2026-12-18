const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (
        !authHeader ||
        !authHeader.startsWith('Bearer ')
    ) {
        return res.status(401).json({
            message: 'Authentication token required'
        });
    }

    const token = authHeader.slice(7).trim();

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

        if (
            !Number.isSafeInteger(decoded.userId) ||
            decoded.userId <= 0 ||
            !Number.isInteger(decoded.exp)
        ) {
            return res.status(401).json({
                message: 'Invalid or expired token'
            });
        }

        req.user = {
            id: decoded.userId
        };

        return next();

    } catch {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });
    }
};

module.exports = authenticate;