import React, { useMemo } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ReferenceLine,
} from 'recharts';
import '../styles/BoxPlotChart.css';

const calculateQuartiles = (data) => {
    if (!data || data.length === 0) return null;
    const sorted = [...data].sort((a, b) => a - b);
    const n = sorted.length;
    const q1Index = Math.floor(n * 0.25);
    const medianIndex = Math.floor(n * 0.5);
    const q3Index = Math.floor(n * 0.75);

    return {
        min: sorted[0],
        q1: sorted[q1Index],
        median: sorted[medianIndex],
        q3: sorted[q3Index],
        max: sorted[n - 1],
        mean: sorted.reduce((a, b) => a + b, 0) / n,
    };
};

const CustomBoxTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="box-tooltip">
                <p className="tooltip-label">{label}</p>
                <div className="stats-grid">
                    <div>Min: <span>{data.min?.toFixed(1) || 'N/A'}%</span></div>
                    <div>Q1: <span>{data.q1?.toFixed(1) || 'N/A'}%</span></div>
                    <div>Median: <span>{data.median?.toFixed(1) || 'N/A'}%</span></div>
                    <div>Mean: <span>{data.mean?.toFixed(1) || 'N/A'}%</span></div>
                    <div>Q3: <span>{data.q3?.toFixed(1) || 'N/A'}%</span></div>
                    <div>Max: <span>{data.max?.toFixed(1) || 'N/A'}%</span></div>
                </div>
            </div>
        );
    }
    return null;
};

export function BoxPlotChart({ hosts = [] }) {
    const boxPlotData = useMemo(() => {
        if (!hosts || hosts.length === 0) return [];

        const cpuValues = hosts.map((h) => h.cpu || 0).filter((v) => v >= 0);
        const memoryValues = hosts.map((h) => h.memory || 0).filter((v) => v >= 0);
        const diskValues = hosts.map((h) => h.disk || 0).filter((v) => v >= 0);
        const networkValues = hosts.map((h) => h.network || 0).filter((v) => v >= 0);

        return [
            { name: 'CPU', ...calculateQuartiles(cpuValues) },
            { name: 'Memory', ...calculateQuartiles(memoryValues) },
            { name: 'Disk', ...calculateQuartiles(diskValues) },
            { name: 'Network', ...calculateQuartiles(networkValues) },
        ];
    }, [hosts]);

    if (!boxPlotData || boxPlotData.length === 0) {
        return <div className="box-plot-container">No data available</div>;
    }

    return (
        <div className="box-plot-container">
            <h3>📊 Statistical Distribution (Box Plot)</h3>
            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={boxPlotData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                    <XAxis type="number" stroke="#161E54" domain={[0, 100]} />
                    <YAxis dataKey="name" type="category" stroke="#161E54" width={80} />
                    <Tooltip content={<CustomBoxTooltip />} />

                    {/* Min-Max Range (whiskers) */}
                    <Bar dataKey="min" stackId="a" fill="rgba(187, 224, 239, 0.3)" name="Min" />

                    {/* Q1 to Median (lower box) */}
                    <Bar dataKey="q1" stackId="a" fill="#FF986A" name="Q1-Median" />

                    {/* Median to Q3 (upper box) */}
                    <Bar dataKey="q3" stackId="a" fill="#08CB00" name="Q3" />

                    {/* Max remainder */}
                    <Bar dataKey="max" stackId="a" fill="rgba(187, 224, 239, 0.2)" name="Max" />

                    {/* Reference line at median */}
                    <ReferenceLine x={50} stroke="#BBE0EF" strokeDasharray="5,5" />
                </BarChart>
            </ResponsiveContainer>

            <div className="box-plot-legend">
                <div className="legend-item">
                    <div className="legend-box" style={{ backgroundColor: '#FF986A' }}></div>
                    <span>Lower Quartile (Q1)</span>
                </div>
                <div className="legend-item">
                    <div className="legend-box" style={{ backgroundColor: '#08CB00' }}></div>
                    <span>Upper Quartile (Q3)</span>
                </div>
                <div className="legend-item">
                    <div className="legend-box" style={{ backgroundColor: '#BBE0EF' }}></div>
                    <span>Min-Max Range</span>
                </div>
            </div>

            <div className="statistics-summary">
                <h4>Key Insights:</h4>
                <ul>
                    {boxPlotData.map((item) => (
                        <li key={item.name}>
                            <strong>{item.name}:</strong> Median {item.median?.toFixed(1)}% | Mean{' '}
                            {item.mean?.toFixed(1)}% | Range {item.min?.toFixed(1)}% - {item.max?.toFixed(1)}%
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
