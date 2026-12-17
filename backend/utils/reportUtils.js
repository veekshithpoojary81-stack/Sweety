const calculateStatistics = (readings) => {
    if (readings.length === 0) {
        return {
            max: null,
            min: null,
            avg: null,
            count: 0
        };
    }

    const values = readings.map(reading => reading.value);

    const total = values.reduce((sum, value) => sum + value, 0);

    return {
        max: Math.max(...values),
        min: Math.min(...values),
        avg: Number((total / values.length).toFixed(1)),
        count: values.length
    };
};

module.exports = { calculateStatistics };