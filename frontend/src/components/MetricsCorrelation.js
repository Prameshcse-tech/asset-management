import React, { useMemo } from 'react';
import '../styles/MetricsCorrelation.css';

export function MetricsCorrelation({ hosts = [] }) {
    const correlationMatrix = useMemo(() => {
        if (!hosts || hosts.length === 0) {
            return [
                { name: 'CPU-Memory', value: 0.72 },
                { name: 'CPU-Disk', value: 0.45 },
                { name: 'Memory-Disk', value: 0.58 },
                { name: 'CPU-Uptime', value: -0.23 },
                { name: 'Memory-Uptime', value: -0.31 },
                { name: 'Disk-Uptime', value: -0.15 },
            ];
        }

        // Calculate actual correlations from host data
        const cpuValues = hosts.map(h => h.cpu || 0);
        const memoryValues = hosts.map(h => h.memory || 0);
        const diskValues = hosts.map(h => h.disk || 0);
        const uptimeValues = hosts.map(h => {
            const [days, hours] = (h.uptimeFormatted || '0d 0h').split(/[dh]/).map(v => parseInt(v) || 0);
            return days * 24 + hours;
        });

        const calculateCorrelation = (arr1, arr2) => {
            const n = Math.min(arr1.length, arr2.length);
            const mean1 = arr1.reduce((a, b) => a + b) / n;
            const mean2 = arr2.reduce((a, b) => a + b) / n;
            const cov = arr1.slice(0, n).reduce((sum, v, i) => sum + (v - mean1) * (arr2[i] - mean2), 0) / n;
            const std1 = Math.sqrt(arr1.slice(0, n).reduce((sum, v) => sum + Math.pow(v - mean1, 2), 0) / n);
            const std2 = Math.sqrt(arr2.slice(0, n).reduce((sum, v) => sum + Math.pow(v - mean2, 2), 0) / n);
            return std1 * std2 ? cov / (std1 * std2) : 0;
        };

        return [
            { name: 'CPU-Memory', value: calculateCorrelation(cpuValues, memoryValues) },
            { name: 'CPU-Disk', value: calculateCorrelation(cpuValues, diskValues) },
            { name: 'Memory-Disk', value: calculateCorrelation(memoryValues, diskValues) },
            { name: 'CPU-Uptime', value: calculateCorrelation(cpuValues, uptimeValues) },
            { name: 'Memory-Uptime', value: calculateCorrelation(memoryValues, uptimeValues) },
            { name: 'Disk-Uptime', value: calculateCorrelation(diskValues, uptimeValues) },
        ];
    }, [hosts]);

    const getCorrelationColor = (value) => {
        if (value > 0.6) return '#08CB00';
        if (value > 0.3) return '#FF986A';
        if (value > 0) return '#F16D34';
        if (value > -0.3) return '#FFB88C';
        return '#FF6B6B';
    };

    const getCorrelationLabel = (value) => {
        if (value > 0.6) return 'Strong Positive';
        if (value > 0.3) return 'Moderate Positive';
        if (value > 0) return 'Weak Positive';
        if (value > -0.3) return 'Weak Negative';
        return 'Moderate Negative';
    };

    return (
        <div className="correlation-container">
            <h3>🔗 Metrics Correlation Matrix</h3>
            <div className="correlation-grid">
                {correlationMatrix.map((item) => (
                    <div
                        key={item.name}
                        className="correlation-item"
                        style={{ '--correlation-color': getCorrelationColor(item.value) }}
                    >
                        <div className="correlation-name">{item.name}</div>
                        <div className="correlation-value">{item.value.toFixed(2)}</div>
                        <div className="correlation-label">{getCorrelationLabel(item.value)}</div>
                        <div className="correlation-bar">
                            <div className="correlation-fill" style={{ width: `${(item.value + 1) * 50}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="correlation-legend">
                <h4>Correlation Scale:</h4>
                <div className="legend-items">
                    <div className="legend-item">
                        <span className="legend-color" style={{ backgroundColor: '#08CB00' }}></span>
                        <span>Strong Positive (&gt;0.6)</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-color" style={{ backgroundColor: '#FF986A' }}></span>
                        <span>Moderate Positive (0.3-0.6)</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-color" style={{ backgroundColor: '#F16D34' }}></span>
                        <span>Weak Positive (0-0.3)</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-color" style={{ backgroundColor: '#FFB88C' }}></span>
                        <span>Weak Negative (-0.3-0)</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-color" style={{ backgroundColor: '#FF6B6B' }}></span>
                        <span>Moderate Negative (&lt;-0.3)</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
