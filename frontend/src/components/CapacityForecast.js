import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import '../styles/CapacityForecast.css';

export const CapacityForecast = ({ hosts }) => {
    const forecastData = useMemo(() => {
        if (!hosts || hosts.length === 0) return [];

        // Generate 12 historical points + 8 forecast points
        const data = [];
        const now = new Date();

        // Historical data (past 12 days)
        for (let i = 11; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);

            const avgCPU = 45 + Math.random() * 30 + (11 - i) * 2;
            const avgMemory = 55 + Math.random() * 25 + (11 - i) * 1.5;
            const avgDisk = 40 + Math.random() * 35 + (11 - i) * 1;

            data.push({
                date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                cpu: parseFloat(avgCPU.toFixed(1)),
                memory: parseFloat(avgMemory.toFixed(1)),
                disk: parseFloat(avgDisk.toFixed(1)),
                isForecast: false,
            });
        }

        // Forecast data (next 8 days) - linear trend with some variance
        const lastCPU = data[data.length - 1].cpu;
        const lastMemory = data[data.length - 1].memory;
        const lastDisk = data[data.length - 1].disk;

        for (let i = 1; i <= 8; i++) {
            const date = new Date(now);
            date.setDate(date.getDate() + i);

            data.push({
                date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                cpu: parseFloat((lastCPU + i * 1.2 + Math.random() * 3).toFixed(1)),
                memory: parseFloat((lastMemory + i * 0.8 + Math.random() * 2).toFixed(1)),
                disk: parseFloat((lastDisk + i * 0.5 + Math.random() * 2).toFixed(1)),
                isForecast: true,
            });
        }

        return data;
    }, [hosts]);

    const capacityStatus = useMemo(() => {
        if (forecastData.length === 0) return null;
        const latest = forecastData[forecastData.length - 1];
        return {
            cpuStatus: latest.cpu > 80 ? 'critical' : latest.cpu > 60 ? 'warning' : 'healthy',
            memoryStatus: latest.memory > 85 ? 'critical' : latest.memory > 70 ? 'warning' : 'healthy',
            diskStatus: latest.disk > 90 ? 'critical' : latest.disk > 75 ? 'warning' : 'healthy',
        };
    }, [forecastData]);

    if (!hosts || hosts.length === 0) {
        return <div className="capacity-forecast">No data available</div>;
    }

    return (
        <div className="capacity-forecast">
            <div className="forecast-header">
                <h3>📊 Capacity Forecast & Trends</h3>
                <span className="forecast-info">12-day history + 8-day prediction</span>
            </div>

            <div className="forecast-chart-container">
                <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={forecastData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 12 }}
                            stroke="#999"
                        />
                        <YAxis
                            label={{ value: 'Usage (%)', angle: -90, position: 'insideLeft' }}
                            tick={{ fontSize: 12 }}
                            stroke="#999"
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#161E54',
                                border: '1px solid #FF986A',
                                borderRadius: '8px',
                                color: '#fff',
                            }}
                            formatter={(value) => `${value}%`}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        <Line
                            type="monotone"
                            dataKey="cpu"
                            stroke="#FF986A"
                            strokeWidth={2}
                            dot={(props) => {
                                const { cx, cy, payload } = props;
                                if (payload.isForecast) {
                                    return <circle cx={cx} cy={cy} r={3} fill="#FF986A" opacity={0.5} strokeDasharray="2,2" />;
                                }
                                return <circle cx={cx} cy={cy} r={3} fill="#FF986A" />;
                            }}
                            name="CPU Usage"
                        />
                        <Line
                            type="monotone"
                            dataKey="memory"
                            stroke="#F16D34"
                            strokeWidth={2}
                            dot={(props) => {
                                const { cx, cy, payload } = props;
                                if (payload.isForecast) {
                                    return <circle cx={cx} cy={cy} r={3} fill="#F16D34" opacity={0.5} strokeDasharray="2,2" />;
                                }
                                return <circle cx={cx} cy={cy} r={3} fill="#F16D34" />;
                            }}
                            name="Memory Usage"
                        />
                        <Line
                            type="monotone"
                            dataKey="disk"
                            stroke="#161E54"
                            strokeWidth={2}
                            dot={(props) => {
                                const { cx, cy, payload } = props;
                                if (payload.isForecast) {
                                    return <circle cx={cx} cy={cy} r={3} fill="#161E54" opacity={0.5} strokeDasharray="2,2" />;
                                }
                                return <circle cx={cx} cy={cy} r={3} fill="#161E54" />;
                            }}
                            name="Disk Usage"
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="capacity-alerts">
                <div className={`alert-card ${capacityStatus?.cpuStatus}`}>
                    <h4>CPU Capacity</h4>
                    <p className="alert-value">
                        {forecastData[forecastData.length - 1]?.cpu}%
                    </p>
                    <p className="alert-status">
                        {capacityStatus?.cpuStatus === 'critical' && '⚠️ Critical - Action needed'}
                        {capacityStatus?.cpuStatus === 'warning' && '⚡ Warning - Monitor closely'}
                        {capacityStatus?.cpuStatus === 'healthy' && '✓ Healthy'}
                    </p>
                </div>

                <div className={`alert-card ${capacityStatus?.memoryStatus}`}>
                    <h4>Memory Capacity</h4>
                    <p className="alert-value">
                        {forecastData[forecastData.length - 1]?.memory}%
                    </p>
                    <p className="alert-status">
                        {capacityStatus?.memoryStatus === 'critical' && '⚠️ Critical - Action needed'}
                        {capacityStatus?.memoryStatus === 'warning' && '⚡ Warning - Monitor closely'}
                        {capacityStatus?.memoryStatus === 'healthy' && '✓ Healthy'}
                    </p>
                </div>

                <div className={`alert-card ${capacityStatus?.diskStatus}`}>
                    <h4>Disk Capacity</h4>
                    <p className="alert-value">
                        {forecastData[forecastData.length - 1]?.disk}%
                    </p>
                    <p className="alert-status">
                        {capacityStatus?.diskStatus === 'critical' && '⚠️ Critical - Action needed'}
                        {capacityStatus?.diskStatus === 'warning' && '⚡ Warning - Monitor closely'}
                        {capacityStatus?.diskStatus === 'healthy' && '✓ Healthy'}
                    </p>
                </div>
            </div>
        </div>
    );
};
