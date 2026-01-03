import React from 'react';
import {
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell,
} from 'recharts';
import '../styles/ScatterPlotAnalysis.css';

const getHealthColor = (cpu, mem) => {
    const avg = (cpu + mem) / 2;
    if (avg > 80) return '#d9493f'; // Red
    if (avg > 60) return '#FF986A'; // Orange
    return '#08CB00'; // Green
};

const CustomScatterTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="scatter-tooltip">
                <p className="tooltip-host">{data.hostname}</p>
                <div className="tooltip-metric">
                    <span>CPU:</span>
                    <span className="metric-value">{data.x}%</span>
                </div>
                <div className="tooltip-metric">
                    <span>Memory:</span>
                    <span className="metric-value">{data.y}%</span>
                </div>
                <div className="tooltip-metric">
                    <span>Disk:</span>
                    <span className="metric-value">{(data.z / 3).toFixed(1)}%</span>
                </div>
            </div>
        );
    }
    return null;
};

export function ScatterPlotAnalysis({ hosts }) {
    if (!hosts || hosts.length === 0) {
        return <div className="scatter-plot-container">No host data available</div>;
    }

    const scatterData = hosts.map((host) => ({
        x: host.cpu || 0,
        y: host.memory || 0,
        z: (host.disk || 0) * 3, // Scale for bubble size
        hostname: host.hostname,
        health: getHealthColor(host.cpu || 0, host.memory || 0),
    }));

    return (
        <div className="scatter-plot-container">
            <h3>🔵 CPU vs Memory Usage Analysis</h3>
            <ResponsiveContainer width="100%" height={350}>
                <ScatterChart margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                    <XAxis
                        type="number"
                        dataKey="x"
                        name="CPU Usage (%)"
                        stroke="#161E54"
                        domain={[0, 100]}
                        tick={{ fontSize: 12 }}
                    />
                    <YAxis
                        type="number"
                        dataKey="y"
                        name="Memory Usage (%)"
                        stroke="#161E54"
                        domain={[0, 100]}
                        tick={{ fontSize: 12 }}
                    />
                    <Tooltip content={<CustomScatterTooltip />} />
                    <Scatter name="Hosts" data={scatterData}>
                        {scatterData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.health} opacity={0.7} />
                        ))}
                    </Scatter>
                    {/* Reference lines */}
                    <line
                        x1="0"
                        y1="60"
                        x2="100"
                        y2="60"
                        stroke="#FFD700"
                        strokeDasharray="5,5"
                        opacity={0.5}
                    />
                </ScatterChart>
            </ResponsiveContainer>
            <div className="scatter-legend">
                <div className="scatter-legend-item">
                    <span className="scatter-legend-dot" style={{ backgroundColor: '#08CB00' }}></span>
                    <span>Healthy (&lt; 60%)</span>
                </div>
                <div className="scatter-legend-item">
                    <span className="scatter-legend-dot" style={{ backgroundColor: '#FF986A' }}></span>
                    <span>Warning (60-80%)</span>
                </div>
                <div className="scatter-legend-item">
                    <span className="scatter-legend-dot" style={{ backgroundColor: '#d9493f' }}></span>
                    <span>Critical (&gt; 80%)</span>
                </div>
            </div>
            <div className="scatter-info">
                <strong>📊 Insights:</strong> Bubble size represents disk usage. Hover over points to see detailed metrics.
                Look for clusters in the bottom-left (healthy) vs top-right (critical).
            </div>
        </div>
    );
}
