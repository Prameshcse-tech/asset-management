import React from 'react';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell,
    ScatterChart,
    Scatter,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';

// Color Palette
const COLORS = {
    light: '#f5f9fc',
    orange1: '#FF986A',
    orange2: '#FF986A',
    darkBlue: '#161E54',
};

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                backgroundColor: '#161E54',
                border: '2px solid #F16D34',
                borderRadius: '8px',
                padding: '8px 12px',
            }}>
                <p style={{ color: '#fff', margin: '0', fontWeight: 'bold' }}>
                    {payload[0].name || label}: {payload[0].value}%
                </p>
            </div>
        );
    }
    return null;
};

// CPU Chart - Area Chart
export function CPUChart({ data, title = "CPU Usage" }) {
    return (
        <div className="chart-container cpu-chart">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={COLORS.darkBlue} stopOpacity={0.9} />
                            <stop offset="95%" stopColor={COLORS.darkBlue} stopOpacity={0.1} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.light} />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                        stroke={COLORS.darkBlue}
                    />
                    <YAxis stroke={COLORS.darkBlue} domain={[0, 100]} />
                    <Tooltip
                        formatter={(value) => `${value}%`}
                        labelFormatter={(label) => new Date(label).toLocaleString()}
                        contentStyle={{ backgroundColor: COLORS.darkBlue, border: `2px solid ${COLORS.orange2}` }}
                        labelStyle={{ color: COLORS.light }}
                    />
                    <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#08CB00"
                        fillOpacity={1}
                        fill="url(#colorCpu)"
                        isAnimationActive={false}
                        strokeWidth={3}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

// Memory Chart - Area Chart
export function MemoryChart({ data, title = "Memory Usage" }) {
    return (
        <div className="chart-container memory-chart">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#08CB00" stopOpacity={0.9} />
                            <stop offset="95%" stopColor="#08CB00" stopOpacity={0.1} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.light} />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                        stroke={COLORS.darkBlue}
                    />
                    <YAxis stroke={COLORS.darkBlue} domain={[0, 100]} />
                    <Tooltip
                        formatter={(value) => `${value}%`}
                        labelFormatter={(label) => new Date(label).toLocaleString()}
                        contentStyle={{ backgroundColor: COLORS.darkBlue, border: `2px solid ${COLORS.orange1}` }}
                        labelStyle={{ color: COLORS.light }}
                    />
                    <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#08CB00"
                        fillOpacity={1}
                        fill="url(#colorMem)"
                        isAnimationActive={false}
                        strokeWidth={3}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

// Disk Chart - Bar Chart
export function DiskChart({ data, title = "Disk Usage" }) {
    return (
        <div className="chart-container disk-chart">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.light} />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                        stroke={COLORS.darkBlue}
                    />
                    <YAxis stroke={COLORS.darkBlue} domain={[0, 100]} />
                    <Tooltip
                        content={<CustomTooltip />}
                    />
                    <Bar
                        dataKey="value"
                        fill={COLORS.orange2}
                        isAnimationActive={false}
                        radius={[8, 8, 0, 0]}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

// Network Chart - Dual Line Chart
export function NetworkChart({ data, title = "Network I/O" }) {
    return (
        <div className="chart-container network-chart">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.light} />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                        stroke={COLORS.darkBlue}
                    />
                    <YAxis stroke={COLORS.darkBlue} />
                    <Tooltip
                        formatter={(value) => `${(value / 1024 / 1024).toFixed(2)} MB`}
                        labelFormatter={(label) => new Date(label).toLocaleString()}
                        contentStyle={{ backgroundColor: COLORS.darkBlue, border: `2px solid ${COLORS.orange1}` }}
                        labelStyle={{ color: COLORS.light }}
                    />
                    <Legend />
                    <Line
                        type="monotone"
                        dataKey="recv"
                        stroke={COLORS.orange2}
                        dot={false}
                        isAnimationActive={false}
                        strokeWidth={3}
                        name="Received"
                    />
                    <Line
                        type="monotone"
                        dataKey="sent"
                        stroke={COLORS.orange1}
                        dot={false}
                        isAnimationActive={false}
                        strokeWidth={3}
                        name="Sent"
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

// Combined Metrics - Multi-line Chart
export function CombinedMetricsChart({ cpuData, memData, diskData, title = "All Metrics Comparison" }) {
    // Combine data from all metrics
    const combined = cpuData.map((cpu, idx) => ({
        time: cpu.time,
        cpu: cpu.value,
        mem: memData[idx]?.value || 0,
        disk: diskData[idx]?.value || 0
    }));

    return (
        <div className="chart-container combined-chart">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={combined}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.light} />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                        stroke={COLORS.darkBlue}
                    />
                    <YAxis stroke={COLORS.darkBlue} domain={[0, 100]} />
                    <Tooltip
                        formatter={(value) => `${value}%`}
                        labelFormatter={(label) => new Date(label).toLocaleString()}
                        contentStyle={{ backgroundColor: COLORS.darkBlue, border: `2px solid ${COLORS.orange1}` }}
                        labelStyle={{ color: COLORS.light }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="cpu" stroke={COLORS.orange2} dot={false} strokeWidth={3} name="CPU" />
                    <Line type="monotone" dataKey="mem" stroke={COLORS.orange1} dot={false} strokeWidth={3} name="Memory" />
                    <Line type="monotone" dataKey="disk" stroke={COLORS.darkBlue} dot={false} strokeWidth={3} name="Disk" />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

// Resource Distribution Pie Chart
export function ResourceDistribution({ cpu, mem, disk, title = "Current Resource Usage" }) {
    const data = [
        { name: 'CPU', value: cpu },
        { name: 'Memory', value: mem },
        { name: 'Disk', value: disk },
    ];

    const BAR_COLORS = ['#FF986A', '#161E54', '#FF986A'];

    return (
        <div className="chart-container bar-chart">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(29, 41, 211, 0.3)" />
                    <XAxis dataKey="name" stroke="#161E54" />
                    <YAxis stroke="#161E54" domain={[0, 100]} />
                    <Tooltip
                        content={<CustomTooltip />}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} isAnimationActive={true}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={BAR_COLORS[index]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

// Health Status Gauge
export function HealthGauge({ health, label = "Health Status" }) {
    const healthMap = {
        good: { color: '#182c83ff', score: 90 },
        warning: { color: '#FF986A', score: 60 },
        critical: { color: '#d9493f', score: 30 },
    };

    const config = healthMap[health] || healthMap.good;

    return (
        <div className="health-gauge">
            <h4>{label}</h4>
            <div className="gauge-bar">
                <div
                    className="gauge-fill"
                    style={{
                        width: `${config.score}%`,
                        background: config.color,
                    }}
                />
            </div>
            <div className="gauge-label">
                <span>{health.toUpperCase()}</span>
                <span>{config.score}%</span>
            </div>
        </div>
    );
}

// Summary Stats
export function SummaryStats({ cpu, mem, disk, uptime }) {
    const getProgressColor = (value) => {
        if (value < 50) return 'linear-gradient(90deg, #18338dff 0%, #18338dff 100%)'; // Light blue
        if (value < 75) return 'linear-gradient(90deg, #FF986A 0%, #ffb38d 100%)'; // Light orange
        return 'linear-gradient(90deg, #FF986A 0%, #cc7040 100%)'; // Darker orange
    };

    return (
        <div className="summary-stats">
            <div className="stat-item">
                <span className="stat-label">CPU Usage</span>
                <span className="stat-value">{cpu}%</span>
                <div className="stat-progress">
                    <div
                        className="stat-progress-bar"
                        style={{
                            width: `${cpu}%`,
                            background: getProgressColor(cpu)
                        }}
                    ></div>
                </div>
            </div>
            <div className="stat-item">
                <span className="stat-label">Memory Usage</span>
                <span className="stat-value">{mem}%</span>
                <div className="stat-progress">
                    <div
                        className="stat-progress-bar"
                        style={{
                            width: `${mem}%`,
                            background: getProgressColor(mem)
                        }}
                    ></div>
                </div>
            </div>
            <div className="stat-item">
                <span className="stat-label">Disk Usage</span>
                <span className="stat-value">{disk}%</span>
                <div className="stat-progress">
                    <div
                        className="stat-progress-bar"
                        style={{
                            width: `${disk}%`,
                            background: getProgressColor(disk)
                        }}
                    ></div>
                </div>
            </div>
            <div className="stat-item">
                <span className="stat-label">Uptime</span>
                <span className="stat-value" style={{ fontSize: '20px' }}>{uptime}</span>
            </div>
        </div>
    );
}

// Performance Radar Chart - NEW VISUALIZATION
export function PerformanceRadar({ cpu, mem, disk, network = 50 }) {
    const data = [
        { metric: 'CPU', value: 100 - Math.min(cpu, 100) },
        { metric: 'Memory', value: 100 - Math.min(mem, 100) },
        { metric: 'Disk', value: 100 - Math.min(disk, 100) },
        { metric: 'Network', value: Math.min(network, 100) },
        { metric: 'System', value: (100 - Math.min((cpu + mem + disk) / 3, 100)) || 50 },
    ];

    return (
        <div className="chart-container radar-chart">
            <h3>Performance Overview</h3>
            <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={data}>
                    <PolarGrid stroke={COLORS.light} />
                    <PolarAngleAxis dataKey="metric" stroke={COLORS.darkBlue} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} stroke={COLORS.darkBlue} />
                    <Radar
                        name="Health"
                        dataKey="value"
                        stroke={COLORS.orange2}
                        fill={COLORS.orange1}
                        fillOpacity={0.6}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: COLORS.darkBlue, border: `2px solid ${COLORS.orange2}` }}
                        labelStyle={{ color: COLORS.light }}
                    />
                </RadarChart>
            </ResponsiveContainer>
        </div>
    );
}

// Scatter Plot - Peak Usage Times - NEW VISUALIZATION
export function PeakUsageChart({ cpuData, title = "Peak Usage Analysis" }) {
    const scatterData = cpuData.map((item, idx) => ({
        time: idx,
        value: item.value,
        timeStr: new Date(item.time).toLocaleTimeString(),
    }));

    return (
        <div className="chart-container scatter-chart">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.light} />
                    <XAxis dataKey="time" stroke={COLORS.darkBlue} />
                    <YAxis stroke={COLORS.darkBlue} domain={[0, 100]} />
                    <Tooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        contentStyle={{ backgroundColor: COLORS.darkBlue, border: `2px solid ${COLORS.orange2}` }}
                        labelStyle={{ color: COLORS.light }}
                        formatter={(value, name) => [
                            `${value}%`,
                            name === 'value' ? 'CPU Usage' : name,
                        ]}
                    />
                    <Scatter
                        name="Usage Points"
                        data={scatterData}
                        fill={COLORS.orange2}
                        fillOpacity={0.8}
                    />
                </ScatterChart>
            </ResponsiveContainer>
        </div>
    );
}

// Stacked Area Chart - Multi-Metric Timeline - NEW VISUALIZATION
export function MetricsTimelineChart({ cpuData, memData, diskData, title = "Resource Timeline" }) {
    const combined = cpuData.map((cpu, idx) => ({
        time: cpu.time,
        cpu: cpu.value,
        mem: memData[idx]?.value || 0,
        disk: diskData[idx]?.value || 0,
    }));

    return (
        <div className="chart-container timeline-chart">
            <h3>{title}</h3>
            <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={combined}>
                    <defs>
                        <linearGradient id="colorCpuStack" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={COLORS.orange2} stopOpacity={0.8} />
                            <stop offset="95%" stopColor={COLORS.orange2} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorMemStack" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={COLORS.orange1} stopOpacity={0.8} />
                            <stop offset="95%" stopColor={COLORS.orange1} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorDiskStack" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={COLORS.darkBlue} stopOpacity={0.8} />
                            <stop offset="95%" stopColor={COLORS.darkBlue} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.light} />
                    <XAxis
                        dataKey="time"
                        tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                        stroke={COLORS.darkBlue}
                    />
                    <YAxis stroke={COLORS.darkBlue} />
                    <Tooltip
                        contentStyle={{ backgroundColor: COLORS.darkBlue, border: `2px solid ${COLORS.orange1}` }}
                        labelStyle={{ color: COLORS.light }}
                        formatter={(value) => `${value}%`}
                    />
                    <Area
                        type="monotone"
                        dataKey="cpu"
                        stackId="1"
                        stroke={COLORS.orange2}
                        fill="url(#colorCpuStack)"
                        name="CPU"
                    />
                    <Area
                        type="monotone"
                        dataKey="mem"
                        stackId="1"
                        stroke={COLORS.orange1}
                        fill="url(#colorMemStack)"
                        name="Memory"
                    />
                    <Area
                        type="monotone"
                        dataKey="disk"
                        stackId="1"
                        stroke={COLORS.darkBlue}
                        fill="url(#colorDiskStack)"
                        name="Disk"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
