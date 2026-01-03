import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import '../styles/PerformanceBenchmark.css';

export function PerformanceBenchmark({ hosts = [], orgMetrics = [] }) {
    const benchmarkData = useMemo(() => {
        if (!hosts || hosts.length === 0) return [];

        // Group hosts by organization and calculate metrics
        const orgGroups = {};
        hosts.forEach(host => {
            const org = host.organization || 'Unassigned';
            if (!orgGroups[org]) {
                orgGroups[org] = { hosts: [], cpu: [], memory: [], disk: [] };
            }
            orgGroups[org].hosts.push(host);
            orgGroups[org].cpu.push(host.cpu || 0);
            orgGroups[org].memory.push(host.memory || 0);
            orgGroups[org].disk.push(host.disk || 0);
        });

        // Calculate performance scores
        const data = Object.entries(orgGroups).map(([org, data]) => {
            const avgCPU = data.cpu.reduce((a, b) => a + b) / data.cpu.length;
            const avgMemory = data.memory.reduce((a, b) => a + b) / data.memory.length;
            const avgDisk = data.disk.reduce((a, b) => a + b) / data.disk.length;
            const healthScore = 100 - (avgCPU + avgMemory + avgDisk) / 3;
            const efficiency = Math.max(0, healthScore);

            return {
                org: org.length > 12 ? org.substring(0, 12) + '...' : org,
                fullName: org,
                healthScore: Math.round(efficiency * 100) / 100,
                efficiency: Math.round(efficiency),
                hostCount: data.hosts.length,
                avgCPU: Math.round(avgCPU * 100) / 100,
                avgMemory: Math.round(avgMemory * 100) / 100,
                avgDisk: Math.round(avgDisk * 100) / 100,
            };
        });

        return data.sort((a, b) => b.efficiency - a.efficiency);
    }, [hosts]);

    const getEfficiencyColor = (efficiency) => {
        if (efficiency > 70) return '#08CB00';
        if (efficiency > 50) return '#FF986A';
        if (efficiency > 30) return '#F16D34';
        return '#d9493f';
    };

    if (!benchmarkData || benchmarkData.length === 0) {
        return <div className="benchmark-container">No data available</div>;
    }

    return (
        <div className="benchmark-container">
            <h3>🏆 Performance Benchmark</h3>
            <div className="benchmark-chart">
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={benchmarkData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                        <XAxis dataKey="org" stroke="#666" />
                        <YAxis stroke="#666" />
                        <Tooltip
                            contentStyle={{
                                background: 'linear-gradient(135deg, #161E54 0%, #1a2560 100%)',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#FFB88C',
                            }}
                            labelStyle={{ color: '#FFB88C' }}
                            cursor={{ fill: 'rgba(255, 152, 106, 0.1)' }}
                        />
                        <Legend />
                        <Bar dataKey="efficiency" name="Health Score" fill="#FF986A" radius={[8, 8, 0, 0]}>
                            {benchmarkData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={getEfficiencyColor(entry.efficiency)} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="benchmark-details">
                <div className="details-grid">
                    {benchmarkData.map((item) => (
                        <div key={item.fullName} className="detail-card">
                            <div className="detail-header">
                                <h4>{item.fullName}</h4>
                                <span className="health-badge" style={{ backgroundColor: getEfficiencyColor(item.efficiency) }}>
                                    {item.efficiency}%
                                </span>
                            </div>
                            <div className="detail-metrics">
                                <div className="metric">
                                    <span className="metric-label">Hosts</span>
                                    <span className="metric-value">{item.hostCount}</span>
                                </div>
                                <div className="metric">
                                    <span className="metric-label">Avg CPU</span>
                                    <span className="metric-value">{item.avgCPU}%</span>
                                </div>
                                <div className="metric">
                                    <span className="metric-label">Avg Memory</span>
                                    <span className="metric-value">{item.avgMemory}%</span>
                                </div>
                                <div className="metric">
                                    <span className="metric-label">Avg Disk</span>
                                    <span className="metric-value">{item.avgDisk}%</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
