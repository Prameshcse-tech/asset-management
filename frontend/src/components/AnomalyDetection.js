import React, { useMemo } from 'react';
import '../styles/AnomalyDetection.css';

export const AnomalyDetection = ({ hosts }) => {
    const anomalies = useMemo(() => {
        if (!hosts || hosts.length === 0) return [];

        const detected = [];

        hosts.forEach((host) => {
            // Check CPU anomalies (spike detection)
            if (host.cpu_percent > 85) {
                detected.push({
                    id: `${host.hostname}-cpu`,
                    hostname: host.hostname,
                    type: 'CPU Spike',
                    value: host.cpu_percent.toFixed(1),
                    severity: host.cpu_percent > 95 ? 'critical' : 'warning',
                    description: `CPU usage spiked to ${host.cpu_percent.toFixed(1)}%`,
                    metric: 'cpu_percent',
                    threshold: 85,
                    timestamp: new Date().toLocaleTimeString(),
                });
            }

            // Check Memory anomalies
            if (host.memory_percent > 90) {
                detected.push({
                    id: `${host.hostname}-memory`,
                    hostname: host.hostname,
                    type: 'Memory Pressure',
                    value: host.memory_percent.toFixed(1),
                    severity: host.memory_percent > 95 ? 'critical' : 'warning',
                    description: `Memory usage at ${host.memory_percent.toFixed(1)}%`,
                    metric: 'memory_percent',
                    threshold: 90,
                    timestamp: new Date().toLocaleTimeString(),
                });
            }

            // Check Disk anomalies
            if (host.disk_percent > 85) {
                detected.push({
                    id: `${host.hostname}-disk`,
                    hostname: host.hostname,
                    type: 'Disk Pressure',
                    value: host.disk_percent.toFixed(1),
                    severity: host.disk_percent > 95 ? 'critical' : 'warning',
                    description: `Disk usage at ${host.disk_percent.toFixed(1)}%`,
                    metric: 'disk_percent',
                    threshold: 85,
                    timestamp: new Date().toLocaleTimeString(),
                });
            }

            // Check for unusual uptime (very low - might indicate restart)
            if (host.uptime_hours && host.uptime_hours < 24) {
                detected.push({
                    id: `${host.hostname}-uptime`,
                    hostname: host.hostname,
                    type: 'Recent Restart',
                    value: host.uptime_hours.toFixed(1),
                    severity: 'info',
                    description: `Host restarted recently (${host.uptime_hours.toFixed(1)}h uptime)`,
                    metric: 'uptime_hours',
                    threshold: 24,
                    timestamp: new Date().toLocaleTimeString(),
                });
            }
        });

        // Sort by severity and time
        return detected.sort((a, b) => {
            const severityOrder = { critical: 0, warning: 1, info: 2 };
            return severityOrder[a.severity] - severityOrder[b.severity];
        });
    }, [hosts]);

    const criticalCount = anomalies.filter(a => a.severity === 'critical').length;
    const warningCount = anomalies.filter(a => a.severity === 'warning').length;
    const infoCount = anomalies.filter(a => a.severity === 'info').length;

    if (!hosts || hosts.length === 0) {
        return <div className="anomaly-detection">No data available</div>;
    }

    return (
        <div className="anomaly-detection">
            <div className="anomaly-header">
                <h3>🔍 Anomaly Detection</h3>
                <div className="anomaly-summary">
                    <span className="critical-badge">{criticalCount} Critical</span>
                    <span className="warning-badge">{warningCount} Warnings</span>
                    <span className="info-badge">{infoCount} Info</span>
                </div>
            </div>

            {anomalies.length === 0 ? (
                <div className="no-anomalies">
                    <p>✓ No anomalies detected - All systems operating normally</p>
                </div>
            ) : (
                <div className="anomalies-list">
                    {anomalies.map((anomaly) => (
                        <div key={anomaly.id} className={`anomaly-item anomaly-${anomaly.severity}`}>
                            <div className="anomaly-icon">
                                {anomaly.severity === 'critical' && '🚨'}
                                {anomaly.severity === 'warning' && '⚠️'}
                                {anomaly.severity === 'info' && 'ℹ️'}
                            </div>
                            <div className="anomaly-content">
                                <div className="anomaly-header-row">
                                    <h4>{anomaly.type}</h4>
                                    <span className="anomaly-host">{anomaly.hostname}</span>
                                </div>
                                <p className="anomaly-description">{anomaly.description}</p>
                                <div className="anomaly-details">
                                    <span className="anomaly-value">
                                        Current: <strong>{anomaly.value}%</strong>
                                    </span>
                                    <span className="anomaly-threshold">
                                        Threshold: {anomaly.threshold}%
                                    </span>
                                    <span className="anomaly-time">{anomaly.timestamp}</span>
                                </div>
                            </div>
                            <div className={`anomaly-severity-badge ${anomaly.severity}`}>
                                {anomaly.severity.toUpperCase()}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="anomaly-stats">
                <div className="stat-item">
                    <span className="stat-label">Total Anomalies</span>
                    <span className="stat-value">{anomalies.length}</span>
                </div>
                <div className="stat-item">
                    <span className="stat-label">Affected Hosts</span>
                    <span className="stat-value">
                        {new Set(anomalies.map(a => a.hostname)).size}
                    </span>
                </div>
                <div className="stat-item">
                    <span className="stat-label">Critical Issues</span>
                    <span className={`stat-value ${criticalCount > 0 ? 'critical' : 'healthy'}`}>
                        {criticalCount}
                    </span>
                </div>
            </div>
        </div>
    );
};
