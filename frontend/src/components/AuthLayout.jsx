import {
    Droplets,
    Activity,
    ShieldCheck,
    ChartNoAxesCombined
} from 'lucide-react';

import '../styles/auth.css';

export default function AuthLayout({ children }) {
    return (
        <main className="auth-container">
            <section className="auth-visual">
                <div className="ocean-orb orb-one" />
                <div className="ocean-orb orb-two" />
                <div className="ocean-orb orb-three" />

                <div className="auth-visual-content">
                    <div className="ocean-brand">
                        <div className="ocean-logo">
                            <Droplets size={30} />
                        </div>

                        <span>Sweety</span>
                    </div>

                    <div className="visual-heading">
                        <span className="visual-badge">
                            <Activity size={16} />
                            Blood Glucose Tracker
                        </span>

                        <h1>
                            Small steps.
                            <br />
                            <span>Better insights.</span>
                        </h1>

                        <p>
                            Record your daily glucose readings,
                            explore your trends and keep your
                            health records organized.
                        </p>
                    </div>

                    <div className="preview-card" aria-hidden="true">
                        <div className="preview-header">
                            <div>
                                <span>Glucose overview</span>
                                <h2>
                                    120.0 <small>mg/dL</small>
                                </h2>
                            </div>

                            <div className="preview-icon">
                                <ChartNoAxesCombined size={26} />
                            </div>
                        </div>

                        <svg
                            viewBox="0 0 360 120"
                            className="preview-chart"
                            fill="none"
                        >
                            <defs>
                                <linearGradient
                                    id="oceanChartFill"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#5eead4"
                                        stopOpacity="0.35"
                                    />

                                    <stop
                                        offset="100%"
                                        stopColor="#5eead4"
                                        stopOpacity="0"
                                    />
                                </linearGradient>
                            </defs>

                            {[25, 55, 85, 115].map((y) => (
                                <line
                                    key={y}
                                    x1="0"
                                    y1={y}
                                    x2="360"
                                    y2={y}
                                    stroke="#ffffff"
                                    strokeOpacity="0.1"
                                    strokeDasharray="4 5"
                                />
                            ))}

                            <path
                                d="M0 85 L60 48 L120 70 L180 30
                                   L240 65 L300 42 L355 55
                                   L355 120 L0 120 Z"
                                fill="url(#oceanChartFill)"
                            />

                            <path
                                className="ocean-chart-line"
                                d="M0 85 L60 48 L120 70 L180 30
                                   L240 65 L300 42 L355 55"
                                stroke="#5eead4"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {[
                                [60, 48],
                                [120, 70],
                                [180, 30],
                                [240, 65],
                                [300, 42],
                                [355, 55]
                            ].map(([x, y]) => (
                                <circle
                                    key={x}
                                    cx={x}
                                    cy={y}
                                    r="4"
                                    fill="#5eead4"
                                    stroke="#0f3445"
                                    strokeWidth="2"
                                />
                            ))}
                        </svg>

                        <div className="preview-footer">
                            <span>Daily average</span>
                            <span>Sample data</span>
                        </div>
                    </div>

                    <div className="privacy-note">
                        <ShieldCheck size={18} />
                        <span>Your readings belong to you.</span>
                    </div>
                </div>
            </section>

            <section className="auth-form-panel">
                <div className="auth-card">
                    <div className="mobile-auth-brand">
                        <Droplets size={30} />
                        <span>Sweety</span>
                    </div>

                    {children}
                </div>
            </section>
        </main>
    );
}