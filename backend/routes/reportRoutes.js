const express = require('express');
const authenticate = require('../middleware/authMiddleware');

const {
    getDailyReport,
    getMTDReport,
    getMonthlyReport
} = require('../controllers/reportController');

const router = express.Router();

router.use(authenticate);

router.get('/daily', getDailyReport);
router.get('/mtd', getMTDReport);
router.get('/monthly', getMonthlyReport);

module.exports = router;