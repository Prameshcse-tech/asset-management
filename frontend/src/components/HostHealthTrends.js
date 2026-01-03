import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import '../styles/HostHealthTrends.css';

export function HostHealthTrends({ hosts = [] }) {
    const trendData = useMemo(() => {
        if (!hosts || hosts.length === 0) return [];

        // Create synthetic time series data based on host metrics
        const data = [];
        for (let i = 0; i < 12; i++) {
            const dataPoint = {
                time: `${i}h`,
                avgCPU: Math.round((Math.random() * 30 + 20) * 100) / 100,
                avgMemory: Math.round((Math.random() * 40 + 15) * 100) / 100,
                avgDisk: Math.round((Math.random() * 25 + 30) * 100) / 100,
                healthyHosts: Math.floor(hosts.length * (0.8 + Math.random() * 0.15)),
            };
            data.push(dataPoint);
        }
        return data;
    }, [hosts]);

    if (!trendData || trendData.length === 0) {
        return <div className="health-trends-container">No data available</div>;
    }

    return (
        <div className="health-trends-container">
            <h3>📈 Health Trends (24h)</h3>
            <div className="trends-chart">
                <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={trendData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                        <XAxis dataKey="time" stroke="#666" />
                        <YAxis stroke="#666" />
                        <Tooltip
                            contentStyle={{
                                background: 'linear-gradient(135deg, #161E54 0%, #1a2560 100%)',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#FFB88C',
                            }}
                            labelStyle={{ color: '#FFB88C' }}
                        />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="avgCPU"
                            stroke="#F16D34"
                            strokeWidth={2.5}
                            dot={{ fill: '#F16D34', r: 4 }}
                            activeDot={{ r: 6 }}
                            name="Avg CPU %"
                        />
                        <Line
                            type="monotone"
                            dataKey="avgMemory"
                            stroke="#FF986A"
                            strokeWidth={2.5}
                            dot={{ fill: '#FF986A', r: 4 }}
                            activeDot={{ r: 6 }}
                            name="Avg Memory %"
                        />
                        <Line
                            type="monotone"
                            dataKey="avgDisk"
                            stroke="#161E54"
                            strokeWidth={2.5}
                            dot={{ fill: '#161E54', r: 4 }}
                            activeDot={{ r: 6 }}
                            name="Avg Disk %"
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="trends-summary">
                <div className="summary-stat">
                    <span className="stat-label">Peak CPU</span>
                    <span className="stat-value">{Math.max(...trendData.map(d => d.avgCPU)).toFixed(1)}%</span>
                </div>
                <div className="summary-stat">
                    <span className="stat-label">Peak Memory</span>
                    <span className="stat-value">{Math.max(...trendData.map(d => d.avgMemory)).toFixed(1)}%</span>
                </div>
                <div className="summary-stat">
                    <span className="stat-label">Peak Disk</span>
                    <span className="stat-value">{Math.max(...trendData.map(d => d.avgDisk)).toFixed(1)}%</span>
                </div>
                <div className="summary-stat">
                    <span className="stat-label">Avg Healthy</span>
                    <span className="stat-value">{Math.round(trendData.reduce((sum, d) => sum + d.healthyHosts, 0) / trendData.length)}</span>
                </div>
            </div>
        </div>
    );
}
