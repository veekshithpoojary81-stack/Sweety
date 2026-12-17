const express = require('express');
const authenticate = require('../middleware/authMiddleware');

const {
    addReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
} = require('../controllers/readingController');

const router = express.Router();

router.use(authenticate);

router.post('/', addReading);
router.get('/', getReadings);
router.get('/:id', getReadingById);
router.put('/:id', updateReading);
router.delete('/:id', deleteReading);

module.exports = router;