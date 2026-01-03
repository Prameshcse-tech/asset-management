import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ReferenceLine,
} from 'recharts';
import '../styles/ThresholdChart.css';

const CustomThresholdTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="threshold-tooltip">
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

export function ThresholdChart({ data = [], metricName = 'CPU', dataKey = 'value' }) {
    if (!data || data.length === 0) {
        return <div className="threshold-container">No data available</div>;
    }

    const chartData = data.slice(-50); // Last 50 data points

    return (
        <div className="threshold-container">
            <h3>⚠️ {metricName} with Threshold Zones</h3>
            <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData}>
                    <defs>
                        <linearGradient id={`${metricName}Gradient`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#FF986A" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#FF986A" stopOpacity={0.1} />
                        </linearGradient>
                        {/* Critical Zone */}
                        <linearGradient id="criticalZone" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#d9493f" stopOpacity={0.15} />
                            <stop offset="100%" stopColor="#d9493f" stopOpacity={0} />
                        </linearGradient>
                        {/* Warning Zone */}
                        <linearGradient id="warningZone" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#FFB88C" stopOpacity={0.1} />
                            <stop offset="100%" stopColor="#FFB88C" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                        stroke="#161E54"
                        tick={{ fontSize: 12 }}
                    />
                    <YAxis stroke="#161E54" domain={[0, 100]} />
                    <Tooltip content={<CustomThresholdTooltip />} />

                    {/* Critical Zone (80-100%) */}
                    <ReferenceLine
                        y={80}
                        stroke="#d9493f"
                        strokeDasharray="5,5"
                        label={{ value: 'Critical (80%)', position: 'right', fill: '#d9493f', fontSize: 12 }}
                    />

                    {/* Warning Zone (60-80%) */}
                    <ReferenceLine
                        y={60}
                        stroke="#FF986A"
                        strokeDasharray="5,5"
                        label={{ value: 'Warning (60%)', position: 'right', fill: '#FF986A', fontSize: 12 }}
                    />

                    {/* Optimal Zone (0-60%) */}
                    <ReferenceLine
                        y={40}
                        stroke="#08CB00"
                        strokeDasharray="5,5"
                        label={{ value: 'Optimal (40%)', position: 'right', fill: '#08CB00', fontSize: 12 }}
                    />

                    <Area
                        type="monotone"
                        dataKey={dataKey}
                        stroke="#FF986A"
                        fillOpacity={1}
                        fill={`url(#${metricName}Gradient)`}
                        strokeWidth={2}
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ResponsiveContainer>

            <div className="threshold-zones">
                <div className="zone good">
                    <span className="zone-color"></span>
                    <span>Healthy (0-60%)</span>
                </div>
                <div className="zone warning">
                    <span className="zone-color"></span>
                    <span>Warning (60-80%)</span>
                </div>
                <div className="zone critical">
                    <span className="zone-color"></span>
                    <span>Critical (80-100%)</span>
                </div>
            </div>
        </div>
    );
}
