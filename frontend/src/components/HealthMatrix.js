import React, { useMemo } from 'react';
import '../styles/HealthMatrix.css';

export const HealthMatrix = ({ hosts }) => {
    const healthData = useMemo(() => {
        if (!hosts || hosts.length === 0) return [];

        // Create a simple health matrix showing hosts by status
        const healthy = hosts.filter(h => h.cpu_percent <= 60 && h.memory_percent <= 70 && h.disk_percent <= 75);
        const warning = hosts.filter(h =>
            (h.cpu_percent > 60 && h.cpu_percent <= 80) ||
            (h.memory_percent > 70 && h.memory_percent <= 85) ||
            (h.disk_percent > 75 && h.disk_percent <= 90)
        );
        const critical = hosts.filter(h => h.cpu_percent > 80 || h.memory_percent > 85 || h.disk_percent > 90);
        const unresponsive = hosts.filter(h => !h.uptime_hours || h.uptime_hours < 1);

        return [
            { label: 'Healthy', count: healthy.length, color: '#4CAF50', percentage: (healthy.length / hosts.length * 100).toFixed(1) },
            { label: 'Warning', count: warning.length, color: '#FFC107', percentage: (warning.length / hosts.length * 100).toFixed(1) },
            { label: 'Critical', count: critical.length, color: '#F44336', percentage: (critical.length / hosts.length * 100).toFixed(1) },
            { label: 'Unresponsive', count: unresponsive.length, color: '#999', percentage: (unresponsive.length / hosts.length * 100).toFixed(1) },
        ];
    }, [hosts]);

    if (!hosts || hosts.length === 0) {
        return <div className="health-matrix">No data available</div>;
    }

    const totalHosts = hosts.length;

    return (
        <div className="health-matrix">
            <div className="matrix-header">
                <h3>📊 HealthMatrix Overview</h3>
                <span className="matrix-total">Total: {totalHosts} hosts</span>
            </div>

            <div className="matrix-grid">
                {healthData.map((item, idx) => (
                    <div key={idx} className="matrix-cell">
                        <div className="matrix-indicator" style={{ backgroundColor: item.color }}></div>
                        <div className="matrix-content">
                            <h4>{item.label}</h4>
                            <div className="matrix-count">{item.count}</div>
                            <div className="matrix-percentage">{item.percentage}%</div>
                        </div>
                        <div className="matrix-bar">
                            <div
                                className="matrix-fill"
                                style={{
                                    backgroundColor: item.color,
                                    width: `${item.percentage}%`
                                }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="matrix-summary">
                <div className="summary-item">
                    <span>Overall Health</span>
                    <strong>
                        {(((healthData[0].count * 100 + healthData[1].count * 50 + healthData[2].count * 10) / (totalHosts * 100)) * 100).toFixed(0)}%
                    </strong>
                </div>
                <div className="summary-item">
                    <span>Critical Issues</span>
                    <strong style={{ color: '#F44336' }}>{healthData[2].count}</strong>
                </div>
                <div className="summary-item">
                    <span>Need Attention</span>
                    <strong style={{ color: '#FFC107' }}>{healthData[1].count}</strong>
                </div>
            </div>
        </div>
    );
};
