import React from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import '../styles/TrendLinesChart.css';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="trend-tooltip">
                <p className="tooltip-label">{label}</p>
                {payload.map((entry, index) => (
                    <p key={index} style={{ color: entry.color, margin: '4px 0' }}>
                        {entry.name}: {entry.value}%
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

export function TrendLinesChart({ cpuData, memData, diskData }) {
    if (!cpuData || cpuData.length === 0) {
        return <div className="trend-container">No trend data available</div>;
    }

    // Get last 30 data points for trend analysis
    const trendData = cpuData.slice(-30).map((item, index) => {
        const memItem = memData && memData.slice(-30)[index];
        const diskItem = diskData && diskData.slice(-30)[index];

        return {
            time: item.time,
            cpu: item.value,
            memory: memItem ? memItem.value : 0,
            disk: diskItem ? diskItem.value : 0,
        };
    });

    return (
        <div className="trend-container">
            <h3>📈 Resource Trends (30-day)</h3>
            <ResponsiveContainer width="100%" height={280}>
                <LineChart data={trendData}>
                    <defs>
                        <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#FF986A" stopOpacity={0.8} />
                            <stop offset="100%" stopColor="#FF986A" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => new Date(time).toLocaleDateString()}
                        stroke="#161E54"
                        tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#161E54" domain={[0, 100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Line
                        type="monotone"
                        dataKey="cpu"
                        stroke="#FF986A"
                        name="CPU"
                        strokeWidth={2.5}
                        dot={false}
                        isAnimationActive={false}
                    />
                    <Line
                        type="monotone"
                        dataKey="memory"
                        stroke="#08CB00"
                        name="Memory"
                        strokeWidth={2.5}
                        dot={false}
                        isAnimationActive={false}
                    />
                    <Line
                        type="monotone"
                        dataKey="disk"
                        stroke="#BBE0EF"
                        name="Disk"
                        strokeWidth={2.5}
                        dot={false}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
