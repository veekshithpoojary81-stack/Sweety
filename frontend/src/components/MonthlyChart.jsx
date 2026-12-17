import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

import '../styles/chart.css';

function MonthlyChart({ readings = [] }) {
    const groupedReadings = {};

    readings.forEach(({ date, value }) => {
        if (!groupedReadings[date]) {
            groupedReadings[date] = [];
        }

        groupedReadings[date].push(value);
    });

    const chartData = Object.entries(groupedReadings)
        .map(([date, values]) => ({
            date,
            day: Number(date.slice(8)),
            average: Number(
                (
                    values.reduce((sum, value) => sum + value, 0)
                    / values.length
                ).toFixed(1)
            ),
            count: values.length
        }))
        .sort((a, b) => a.date.localeCompare(b.date));

    const daysInMonth = chartData.length > 0
        ? new Date(
            Number(chartData[0].date.slice(0, 4)),
            Number(chartData[0].date.slice(5, 7)),
            0
        ).getDate()
        : 31;

    return (
        <section className="monthly-chart-card">
            <div className="chart-heading">
                <h2>Monthly Glucose Trend</h2>

                <p>
                    Daily average glucose levels (mg/dL).
                    Only recorded days are plotted.
                </p>
            </div>

            {chartData.length === 0 ? (
                <div className="chart-empty">
                    No glucose readings available for this month.
                </div>
            ) : (
                <div className="chart-container">
                    <ResponsiveContainer width="100%" height={320}>
                        <LineChart
                            data={chartData}
                            margin={{
                                top: 15,
                                right: 25,
                                left: 0,
                                bottom: 10
                            }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#e2e8f0"
                            />

                            <XAxis
                                dataKey="day"
                                type="number"
                                domain={[1, daysInMonth]}
                                ticks={[
                                    1, 5, 10, 15, 20, 25, daysInMonth
                                ]}
                                stroke="#64748b"
                                fontSize={12}
                            />

                            <YAxis
                                stroke="#64748b"
                                fontSize={12}
                                domain={[0, 'auto']}
                            />

                            <Tooltip
                                labelFormatter={(day, payload) =>
                                    `Date: ${payload?.[0]?.payload?.date || day}`
                                }
                                formatter={(value, name, item) => [
                                    `${Number(value).toFixed(1)} mg/dL (${item.payload.count} ${item.payload.count === 1 ? 'reading' : 'readings'})`,
                                    'Daily average'
                                ]}
                            />

                            <Line
                                type="linear"
                                dataKey="average"
                                stroke="#0d9488"
                                strokeWidth={3}
                                dot={{
                                    r: 4,
                                    fill: '#0d9488'
                                }}
                                activeDot={{ r: 7 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
        </section>
    );
}

export default MonthlyChart;