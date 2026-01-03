import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    CPUChart,
    MemoryChart,
    DiskChart,
    NetworkChart,
    CombinedMetricsChart,
    ResourceDistribution,
    HealthGauge,
    SummaryStats,
    PerformanceRadar,
    PeakUsageChart,
    MetricsTimelineChart,
} from '../components/Charts';
import { HostMetricsVisualization } from '../components/HostMetricsVisualization';
import { GaugeChart } from '../components/GaugeChart';
import { TrendLinesChart } from '../components/TrendLinesChart';
import { ThresholdChart } from '../components/ThresholdChart';
import '../styles/HostDetailsView.css';

function HostDetailsView({ organization, hostname, onBack }) {
    const [hostData, setHostData] = useState(null);
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [timeRange, setTimeRange] = useState('24h');
    const [showAdvancedView, setShowAdvancedView] = useState(false);

    const fetchHostDetails = async () => {
        try {
            const response = await axios.get(`/api/${organization}/host/${hostname}`);
            setHostData(response.data.data);
        } catch (err) {
            setError('Failed to fetch host details');
            console.error(err);
        }
    };

    const fetchMetrics = async () => {
        try {
            const response = await axios.get(`/api/${organization}/host/${hostname}/metrics?timeRange=${timeRange}`);
            setMetrics(response.data.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to fetch metrics');
            console.error(err);
            setLoading(false);
        }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        fetchHostDetails();
        fetchMetrics();
    }, [organization, hostname, timeRange]);

    if (!hostData || !metrics) {
        return (
            <div className="host-details-view">
                {error && <div className="error-message">{error}</div>}
                {loading && <div className="loading">Loading host details...</div>}
            </div>
        );
    }

    // If advanced view is enabled, show the new visualization
    if (showAdvancedView) {
        return (
            <div className="host-details-view">
                <div className="details-header">
                    <button className="back-btn" onClick={() => setShowAdvancedView(false)}>← Back to Details</button>
                    <div className="header-info">
                        <h2>{hostname}</h2>
                        <span className={`status-badge ${hostData.status}`}>
                            {hostData.status.toUpperCase()}
                        </span>
                    </div>
                </div>
                <HostMetricsVisualization hostData={hostData} metrics={metrics} />
            </div>
        );
    }

    return (
        <div className="host-details-view">
            <div className="details-header">
                <button className="back-btn" onClick={onBack}>← Back</button>
                <div className="header-info">
                    <h2>{hostname}</h2>
                    <span className={`status-badge ${hostData.status}`}>
                        {hostData.status.toUpperCase()}
                    </span>
                </div>
                <button className="advanced-view-btn" onClick={() => setShowAdvancedView(true)}>📊 Advanced View</button>
            </div>

            <div className="time-range-selector">
                <label>Time Range:</label>
                {['1h', '6h', '24h', '7d'].map(range => (
                    <button
                        key={range}
                        className={`range-btn ${timeRange === range ? 'active' : ''}`}
                        onClick={() => setTimeRange(range)}
                    >
                        {range}
                    </button>
                ))}
            </div>

            <div className="details-container">
                <div className="summary-section">
                    <SummaryStats
                        cpu={hostData.cpu}
                        mem={hostData.mem}
                        disk={hostData.disk}
                        uptime={hostData.uptimeFormatted}
                    />
                    <HealthGauge health={hostData.health} label="System Health" />
                </div>

                <div className="gauge-section">
                    <ResourceDistribution
                        cpu={hostData.cpu}
                        mem={hostData.mem}
                        disk={hostData.disk}
                    />
                </div>
            </div>

            <div className="gauge-charts-grid">
                <GaugeChart value={hostData.cpu} label="CPU Usage" color="#FF986A" threshold={80} />
                <GaugeChart value={hostData.mem} label="Memory Usage" color="#08CB00" threshold={80} />
                <GaugeChart value={hostData.disk} label="Disk Usage" color="#BBE0EF" threshold={80} />
            </div>

            <div className="charts-grid">
                {metrics.cpu.length > 0 && <CPUChart data={metrics.cpu} title="CPU Usage - Area Chart" />}
                {metrics.mem.length > 0 && <MemoryChart data={metrics.mem} title="Memory Usage - Area Chart" />}
                {metrics.disk.length > 0 && <DiskChart data={metrics.disk} title="Disk Usage - Bar Chart" />}
                {metrics.network.length > 0 && <NetworkChart data={metrics.network} />}
            </div>

            {metrics.cpu.length > 0 && <TrendLinesChart cpuData={metrics.cpu} memData={metrics.mem} diskData={metrics.disk} />}

            {/* Threshold Charts with Warning/Critical Zones - Tier 2 */}
            {metrics.cpu.length > 0 && <ThresholdChart data={metrics.cpu} metricName="CPU" dataKey="value" />}
            {metrics.mem.length > 0 && <ThresholdChart data={metrics.mem} metricName="Memory" dataKey="value" />}
            {metrics.disk.length > 0 && <ThresholdChart data={metrics.disk} metricName="Disk" dataKey="value" />}

            {metrics.cpu.length > 0 && metrics.mem.length > 0 && metrics.disk.length > 0 && (
                <div className="combined-charts">
                    <CombinedMetricsChart
                        cpuData={metrics.cpu}
                        memData={metrics.mem}
                        diskData={metrics.disk}
                    />
                </div>
            )}

            <div className="advanced-charts-grid">
                {metrics.cpu.length > 0 && metrics.mem.length > 0 && metrics.disk.length > 0 && (
                    <>
                        <PerformanceRadar
                            cpu={hostData.cpu}
                            mem={hostData.mem}
                            disk={hostData.disk}
                        />
                        <PeakUsageChart cpuData={metrics.cpu} />
                        <MetricsTimelineChart
                            cpuData={metrics.cpu}
                            memData={metrics.mem}
                            diskData={metrics.disk}
                        />
                    </>
                )}
            </div>

            <div className="additional-info">
                <h3>Additional Information</h3>
                <div className="info-grid">
                    <div className="info-item">
                        <span className="info-label">Total Memory:</span>
                        <span className="info-value">{hostData.totalMem}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Total Disk:</span>
                        <span className="info-value">{hostData.totalDisk}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Last Seen:</span>
                        <span className="info-value">
                            {new Date(hostData.lastSeen).toLocaleString()}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default HostDetailsView;
