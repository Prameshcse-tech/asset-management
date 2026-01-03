import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import '../styles/HostComparison.css';

export const HostComparison = ({ hosts }) => {
    const comparisonData = useMemo(() => {
        if (!hosts || hosts.length === 0) return [];

        return hosts.slice(0, 10).map((host) => ({
            hostname: host?.hostname ? host.hostname.split('.')[0] : 'Unknown',
            cpu: parseFloat(host.cpu_percent?.toFixed(1) || 0),
            memory: parseFloat(host.memory_percent?.toFixed(1) || 0),
            disk: parseFloat(host.disk_percent?.toFixed(1) || 0),
            status: host.cpu_percent > 80 || host.memory_percent > 85 ? 'critical' : host.cpu_percent > 60 || host.memory_percent > 70 ? 'warning' : 'healthy',
        }));
    }, [hosts]);

    if (!hosts || hosts.length === 0) {
        return <div className="host-comparison">No data available</div>;
    }

    return (
        <div className="host-comparison">
            <div className="comparison-header">
                <h3>🖥️ TopHosts Comparison</h3>
                <span className="comparison-info">Top 10 by resource usage</span>
            </div>

            <div className="comparison-chart">
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={comparisonData} margin={{ top: 5, right: 30, left: 0, bottom: 60 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                        <XAxis
                            dataKey="hostname"
                            tick={{ fontSize: 11, angle: -45, textAnchor: 'end', height: 80 }}
                            interval={0}
                            stroke="#999"
                        />
                        <YAxis
                            label={{ value: 'Usage (%)', angle: -90, position: 'insideLeft' }}
                            tick={{ fontSize: 11 }}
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
                        <Bar dataKey="cpu" fill="#FF986A" name="CPU" />
                        <Bar dataKey="memory" fill="#F16D34" name="Memory" />
                        <Bar dataKey="disk" fill="#161E54" name="Disk" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="comparison-stats">
                {comparisonData.length > 0 && (
                    <>
                        <div className="stat-box">
                            <span>Avg CPU</span>
                            <strong>
                                {(comparisonData.reduce((sum, h) => sum + h.cpu, 0) / comparisonData.length).toFixed(1)}%
                            </strong>
                        </div>
                        <div className="stat-box">
                            <span>Avg Memory</span>
                            <strong>
                                {(comparisonData.reduce((sum, h) => sum + h.memory, 0) / comparisonData.length).toFixed(1)}%
                            </strong>
                        </div>
                        <div className="stat-box">
                            <span>Avg Disk</span>
                            <strong>
                                {(comparisonData.reduce((sum, h) => sum + h.disk, 0) / comparisonData.length).toFixed(1)}%
                            </strong>
                        </div>
                        <div className="stat-box">
                            <span>Healthy Hosts</span>
                            <strong>{comparisonData.filter(h => h.status === 'healthy').length}</strong>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
