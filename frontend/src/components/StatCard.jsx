import { useEffect, useState } from 'react';

function AnimatedNumber({ value }) {
    const [displayValue, setDisplayValue] = useState(0);

    const target = Number(value);
    const decimals = String(value).includes('.') ? 1 : 0;

    useEffect(() => {
        if (!Number.isFinite(target)) return;

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        const duration = reducedMotion ? 0 : 850;

        let animationFrame;
        let startTime;

        const animate = (timestamp) => {
            if (startTime === undefined) {
                startTime = timestamp;
            }

            const progress = duration === 0
                ? 1
                : Math.min((timestamp - startTime) / duration, 1);

            const easedProgress = 1 - Math.pow(1 - progress, 3);

            setDisplayValue(target * easedProgress);

            if (progress < 1) {
                animationFrame = requestAnimationFrame(animate);
            }
        };

        animationFrame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrame);
    }, [target]);

    return (
        <>
            <span className="animated-value" aria-hidden="true">
                {displayValue.toFixed(decimals)}
            </span>

            <span className="visually-hidden">
                {value}
            </span>
        </>
    );
}

export default function StatCard({
    title,
    value,
    unit,
    icon: Icon,
    color
}) {
    return (
        <article className={`stat-card stat-${color}`}>
            <div className="stat-decoration" />

            <div className="stat-card-header">
                <div className={`stat-icon ${color}`}>
                    <Icon size={23} strokeWidth={2} />
                </div>
            </div>

            <div className="stat-content">
                <p>{title}</p>

                <h2>
                    {value != null ? (
                        <AnimatedNumber
                            key={String(value)}
                            value={value}
                        />
                    ) : (
                        '—'
                    )}

                    {value != null && unit && (
                        <span className="stat-unit">
                            {unit}
                        </span>
                    )}
                </h2>
            </div>
        </article>
    );
}