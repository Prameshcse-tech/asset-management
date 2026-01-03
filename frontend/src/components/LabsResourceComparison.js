import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell,
} from 'recharts';
import '../styles/LabsResourceComparison.css';

const COLORS = ['#FF986A', '#08CB00', '#BBE0EF'];

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="labs-tooltip">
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

export function LabsResourceComparison({ orgMetrics, hosts }) {
    if (!orgMetrics || orgMetrics.length === 0) {
        return <div className="labs-container">No data available</div>;
    }

    // Group hosts by lab
    const labMetrics = {};

    if (hosts && hosts.length > 0) {
        hosts.forEach((host) => {
            const lab = host.lab || 'Unknown Lab';
            if (!labMetrics[lab]) {
                labMetrics[lab] = { cpu: 0, mem: 0, disk: 0, count: 0 };
            }
            labMetrics[lab].cpu += host.cpu || 0;
            labMetrics[lab].mem += host.mem || 0;
            labMetrics[lab].disk += host.disk || 0;
            labMetrics[lab].count += 1;
        });
    }

    // Convert to array and calculate averages
    const labData = Object.entries(labMetrics).map(([lab, metrics]) => ({
        name: lab,
        CPU: Math.round(metrics.cpu / metrics.count),
        Memory: Math.round(metrics.mem / metrics.count),
        Disk: Math.round(metrics.disk / metrics.count),
    }));

    if (labData.length === 0) {
        return <div className="labs-container">No lab data available</div>;
    }

    return (
        <div className="labs-container">
            <h3>🏢 Resource Utilization by Lab</h3>
            <ResponsiveContainer width="100%" height={280}>
                <BarChart data={labData} margin={{ top: 20, right: 30, left: 0, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                    <XAxis
                        dataKey="name"
                        stroke="#161E54"
                        tick={{ fontSize: 12 }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                    />
                    <YAxis stroke="#161E54" domain={[0, 100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="CPU" fill="#FF986A" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="Memory" fill="#08CB00" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="Disk" fill="#BBE0EF" radius={[8, 8, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
