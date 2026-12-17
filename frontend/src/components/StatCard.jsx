export default function StatCard({
    title,
    value,
    unit,
    icon: Icon,
    color
}) {
    return (
        <div className="stat-card">
            <div className={`stat-icon ${color}`}>
                <Icon size={24} />
            </div>

            <div className="stat-content">
                <p>{title}</p>

                <h2>
                    {value ?? '—'}
                    {value != null && unit && (
                        <span>{unit}</span>
                    )}
                </h2>
            </div>
        </div>
    );
}