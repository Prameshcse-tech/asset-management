import React from 'react';
import {
    PieChart,
    Pie,
    Cell,
    Legend,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

const COLORS = ['#FF986A', '#F16D34', '#161E54'];

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                backgroundColor: '#161E54',
                border: '2px solid #F16D34',
                borderRadius: '8px',
                padding: '8px 12px',
            }}>
                <p style={{ color: '#fff', margin: '0', fontWeight: 'bold' }}>
                    {payload[0].name}: {payload[0].value}%
                </p>
            </div>
        );
    }
    return null;
};

export function CPUUsageByOrg({ data, title = "Total CPU Usage by Organization" }) {
    if (!data || data.length === 0) {
        return (
            <div className="org-pie-chart-container">
                <h3>{title}</h3>
                <p className="no-data">No data available</p>
            </div>
        );
    }

    const chartData = data.map(org => ({
        name: org.name,
        value: org.cpu,
        hosts: org.hostCount,
    }));

    return (
        <div className="org-pie-chart-container">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, value, hosts }) => `${name}: ${value}% (${hosts} hosts)`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        startAngle={90}
                        endAngle={450}
                        labelStyle={{ fill: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip
                        content={<CustomTooltip />}
                    />
                    <Legend
                        verticalAlign="bottom"
                        height={36}
                        wrapperStyle={{ paddingTop: '20px' }}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

export function MemoryUsageByOrg({ data, title = "Total Memory Usage by Organization" }) {
    if (!data || data.length === 0) {
        return (
            <div className="org-pie-chart-container">
                <h3>{title}</h3>
                <p className="no-data">No data available</p>
            </div>
        );
    }

    const chartData = data.map(org => ({
        name: org.name,
        value: org.mem,
        hosts: org.hostCount,
    }));

    return (
        <div className="org-pie-chart-container">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, value, hosts }) => `${name}: ${value}% (${hosts} hosts)`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        startAngle={90}
                        endAngle={450}
                        labelStyle={{ fill: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip
                        content={<CustomTooltip />}
                    />
                    <Legend
                        verticalAlign="bottom"
                        height={36}
                        wrapperStyle={{ paddingTop: '20px' }}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

export function CombinedOrgMetricsPie({ data, title = "Organization Resource Metrics" }) {
    if (!data || data.length === 0) {
        return (
            <div className="org-pie-chart-container">
                <h3>{title}</h3>
                <p className="no-data">No data available</p>
            </div>
        );
    }

    const chartData = data.map(org => ({
        name: org.name,
        cpu: org.cpu,
        mem: org.mem,
        hosts: org.hostCount,
        average: Math.round((org.cpu + org.mem) / 2),
    }));

    return (
        <div className="org-pie-chart-container">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, average, hosts }) => `${name}: ${average}% (${hosts} hosts)`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="average"
                        startAngle={90}
                        endAngle={450}
                        labelStyle={{ fill: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip
                        content={<CustomTooltip />}
                    />
                    <Legend
                        verticalAlign="bottom"
                        height={36}
                        wrapperStyle={{ paddingTop: '20px' }}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
