import React from 'react';
import '../styles/HostsHeatmap.css';

export function HostsHeatmap({ hosts }) {
    if (!hosts || hosts.length === 0) {
        return <div className="heatmap-container">No hosts available</div>;
    }

    const getHealthColor = (status) => {
        switch (status) {
            case 'online':
                return '#08CB00'; // Green
            case 'warning':
                return '#FF986A'; // Orange
            case 'offline':
                return '#d9493f'; // Red
            default:
                return '#999';
        }
    };

    const getHealthLevel = (cpu, mem, disk) => {
        const avg = (cpu + mem + disk) / 3;
        if (avg > 80) return 'critical';
        if (avg > 60) return 'warning';
        return 'online';
    };

    return (
        <div className="heatmap-container">
            <h3>🟩 System Health Heatmap</h3>
            <div className="heatmap-legend">
                <div className="legend-item">
                    <span className="legend-color" style={{ backgroundColor: '#08CB00' }}></span>
                    <span>Healthy (0-60%)</span>
                </div>
                <div className="legend-item">
                    <span className="legend-color" style={{ backgroundColor: '#FF986A' }}></span>
                    <span>Warning (60-80%)</span>
                </div>
                <div className="legend-item">
                    <span className="legend-color" style={{ backgroundColor: '#d9493f' }}></span>
                    <span>Critical (80%+)</span>
                </div>
            </div>
            <div className="heatmap-grid">
                {hosts.map((host) => {
                    const health = getHealthLevel(host.cpu || 0, host.mem || 0, host.disk || 0);
                    const color = getHealthColor(health);
                    const avg = ((host.cpu || 0) + (host.mem || 0) + (host.disk || 0)) / 3;

                    return (
                        <div
                            key={host.hostname}
                            className="heatmap-cell"
                            style={{ backgroundColor: color, opacity: 0.7 + (avg / 100) * 0.3 }}
                            title={`${host.hostname}\nCPU: ${host.cpu}% | MEM: ${host.mem}% | DISK: ${host.disk}%`}
                        >
                            <span className="host-name">{host.hostname}</span>
                            <span className="health-value">{Math.round(avg)}%</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
