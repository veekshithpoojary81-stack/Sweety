import {
    ComposedChart,
    Area,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

import {
    Activity,
    ChartNoAxesCombined
} from 'lucide-react';

import '../styles/chart.css';

function ChartTooltip({ active, payload }) {
    if (!active || !payload?.length) {
        return null;
    }

    const data = payload[0].payload;

    const formattedDate = new Date(
        `${data.date}T00:00:00`
    ).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    return (
        <div className="ocean-tooltip">
            <p className="tooltip-date">
                {formattedDate}
            </p>

            <div className="tooltip-value">
                <Activity size={18} />

                <strong>
                    {data.average.toFixed(1)}
                </strong>

                <span>mg/dL</span>
            </div>

            <p className="tooltip-details">
                Average of {data.count}{' '}
                {data.count === 1 ? 'reading' : 'readings'}
            </p>
        </div>
    );
}

function MonthlyChart({
    readings = [],
    startDate,
    endDate
}) {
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
                    values.reduce(
                        (sum, value) => sum + value,
                        0
                    ) / values.length
                ).toFixed(1)
            ),
            count: values.length
        }))
        .sort((a, b) => a.date.localeCompare(b.date));

    const daysInMonth = endDate
        ? Number(endDate.slice(8))
        : 31;

    const monthName = startDate
        ? new Date(
            `${startDate}T00:00:00`
        ).toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric'
        })
        : 'Monthly overview';

    const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.(
            '(prefers-reduced-motion: reduce)'
        )?.matches;

    return (
        <section className="monthly-chart-card">
            <div className="chart-heading">
                <div className="chart-title-group">
                    <div className="chart-title-icon">
                        <ChartNoAxesCombined size={24} />
                    </div>

                    <div>
                        <h2>Monthly Glucose Trend</h2>

                        <p>{monthName}</p>
                    </div>
                </div>

                <div className="chart-legend">
                    <span className="chart-legend-dot" />
                    Daily average
                </div>
            </div>

            {chartData.length === 0 ? (
                <div className="chart-empty">
                    No glucose readings available for this month.
                </div>
            ) : (
                <>
                    <div className="chart-container">
                        <ResponsiveContainer
                            width="100%"
                            height={340}
                        >
                            <ComposedChart
                                data={chartData}
                                margin={{
                                    top: 20,
                                    right: 20,
                                    left: 0,
                                    bottom: 15
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="glucoseOceanGradient"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#14b8a6"
                                            stopOpacity={0.32}
                                        />

                                        <stop
                                            offset="55%"
                                            stopColor="#2dd4bf"
                                            stopOpacity={0.12}
                                        />

                                        <stop
                                            offset="100%"
                                            stopColor="#2dd4bf"
                                            stopOpacity={0.01}
                                        />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    strokeDasharray="4 6"
                                    stroke="#dce8ef"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="day"
                                    type="number"
                                    domain={[1, daysInMonth]}
                                    ticks={[
                                        1,
                                        5,
                                        10,
                                        15,
                                        20,
                                        25,
                                        daysInMonth
                                    ]}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: '#64748b',
                                        fontSize: 12
                                    }}
                                    dy={10}
                                />

                                <YAxis
                                    domain={[0, 'auto']}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                        fill: '#64748b',
                                        fontSize: 12
                                    }}
                                    width={48}
                                />

                                <Tooltip
                                    content={<ChartTooltip />}
                                    cursor={{
                                        stroke: '#0d9488',
                                        strokeWidth: 1,
                                        strokeDasharray: '5 5'
                                    }}
                                />

                                <Area
                                    type="linear"
                                    dataKey="average"
                                    stroke="none"
                                    fill="url(#glucoseOceanGradient)"
                                    isAnimationActive={!reducedMotion}
                                    animationDuration={1100}
                                    animationEasing="ease-out"
                                    tooltipType="none"
                                />

                                <Line
                                    type="linear"
                                    dataKey="average"
                                    stroke="#0d9488"
                                    strokeWidth={3}
                                    isAnimationActive={!reducedMotion}
                                    animationDuration={1200}
                                    animationEasing="ease-out"
                                    dot={{
                                        r: 5,
                                        fill: '#ffffff',
                                        stroke: '#0d9488',
                                        strokeWidth: 2.5
                                    }}
                                    activeDot={{
                                        r: 8,
                                        fill: '#0d9488',
                                        stroke: '#ccfbf1',
                                        strokeWidth: 4
                                    }}
                                />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="chart-footer">
                        <span>
                            Glucose level (mg/dL)
                        </span>

                        <span>
                            Day of month
                        </span>
                    </div>

                    <div className="chart-information">
                        <Activity size={17} />

                        <p>
                            Each point represents the average glucose
                            recorded on that day. Lines connect recorded
                            days, including across gaps.
                        </p>
                    </div>
                </>
            )}
        </section>
    );
}

export default MonthlyChart;