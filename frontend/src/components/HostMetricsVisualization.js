import React from 'react';
import {
    AreaChart,
    Area,
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ComposedChart,
} from 'recharts';
import '../styles/HostMetricsVisualization.css';

const COLORS = {
    primary: '#161E54',
    orange: '#FF986A',
    darkOrange: '#F16D34',
    lightBlue: '#BBE0EF',
    green: '#08CB00',
    red: '#d9493f',
    accent: '#f5f9fc',
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="custom-tooltip">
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

const PieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        return (
            <div className="custom-tooltip">
                <p className="tooltip-label">{payload[0].name}: {payload[0].value}%</p>
            </div>
        );
    }
    return null;
};

export function HostMetricsVisualization({ hostData, metrics }) {
    if (!hostData || !metrics) {
        return <div className="loading">Loading metrics...</div>;
    }

    // Prepare data for pie charts
    const resourceDistributionData = [
        { name: 'CPU', value: Math.round(hostData.cpu) },
        { name: 'Memory', value: Math.round(hostData.mem) },
        { name: 'Disk', value: Math.round(hostData.disk) },
    ];

    // Prepare radar data
    const radarData = [
        { metric: 'CPU', current: hostData.cpu, optimal: 50 },
        { metric: 'Memory', current: hostData.mem, optimal: 50 },
        { metric: 'Disk', current: hostData.disk, optimal: 50 },
    ];

    // Get latest 10 data points for better visualization
    const getLatestData = (data, limit = 10) => {
        return data.slice(-limit);
    };

    return (
        <div className="host-metrics-visualization">
            {/* Header Section */}
            <div className="metrics-header">
                <h2>System Performance Metrics</h2>
                <p>Real-time monitoring and analytics for {hostData.hostname || 'Host'}</p>
            </div>

            {/* Quick Stats Cards */}
            <div className="quick-stats">
                <div className="stat-card cpu-card">
                    <div className="stat-icon">📊</div>
                    <div className="stat-content">
                        <h4>CPU Usage</h4>
                        <p className="stat-value">{hostData.cpu}%</p>
                        <span className="stat-bar">
                            <span className="stat-fill" style={{ width: `${hostData.cpu}%`, backgroundColor: COLORS.orange }}></span>
                        </span>
                    </div>
                </div>
                <div className="stat-card memory-card">
                    <div className="stat-icon">💾</div>
                    <div className="stat-content">
                        <h4>Memory Usage</h4>
                        <p className="stat-value">{hostData.mem}%</p>
                        <span className="stat-bar">
                            <span className="stat-fill" style={{ width: `${hostData.mem}%`, backgroundColor: COLORS.green }}></span>
                        </span>
                    </div>
                </div>
                <div className="stat-card disk-card">
                    <div className="stat-icon">💿</div>
                    <div className="stat-content">
                        <h4>Disk Usage</h4>
                        <p className="stat-value">{hostData.disk}%</p>
                        <span className="stat-bar">
                            <span className="stat-fill" style={{ width: `${hostData.disk}%`, backgroundColor: COLORS.lightBlue }}></span>
                        </span>
                    </div>
                </div>
                <div className="stat-card health-card">
                    <div className="stat-icon">❤️</div>
                    <div className="stat-content">
                        <h4>System Health</h4>
                        <p className="stat-value">{hostData.health?.toUpperCase() || 'GOOD'}</p>
                        <span className={`health-indicator ${hostData.health}`}></span>
                    </div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="charts-grid">
                {/* CPU Usage Area Chart */}
                {metrics.cpu && metrics.cpu.length > 0 && (
                    <div className="chart-card cpu-chart-card">
                        <h3>CPU Usage Over Time</h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={getLatestData(metrics.cpu)}>
                                <defs>
                                    <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={COLORS.orange} stopOpacity={0.8} />
                                        <stop offset="95%" stopColor={COLORS.orange} stopOpacity={0.1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBlue} opacity={0.3} />
                                <XAxis
                                    dataKey="time"
                                    tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                                    stroke={COLORS.primary}
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis stroke={COLORS.primary} domain={[0, 100]} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke={COLORS.orange}
                                    fillOpacity={1}
                                    fill="url(#cpuGradient)"
                                    strokeWidth={2}
                                    isAnimationActive={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Memory Usage Area Chart */}
                {metrics.mem && metrics.mem.length > 0 && (
                    <div className="chart-card memory-chart-card">
                        <h3>Memory Usage Over Time</h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={getLatestData(metrics.mem)}>
                                <defs>
                                    <linearGradient id="memGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={COLORS.green} stopOpacity={0.8} />
                                        <stop offset="95%" stopColor={COLORS.green} stopOpacity={0.1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBlue} opacity={0.3} />
                                <XAxis
                                    dataKey="time"
                                    tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                                    stroke={COLORS.primary}
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis stroke={COLORS.primary} domain={[0, 100]} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke={COLORS.green}
                                    fillOpacity={1}
                                    fill="url(#memGradient)"
                                    strokeWidth={2}
                                    isAnimationActive={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Disk Usage Bar Chart */}
                {metrics.disk && metrics.disk.length > 0 && (
                    <div className="chart-card disk-chart-card">
                        <h3>Disk Usage Trend</h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={getLatestData(metrics.disk)}>
                                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBlue} opacity={0.3} />
                                <XAxis
                                    dataKey="time"
                                    tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                                    stroke={COLORS.primary}
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis stroke={COLORS.primary} domain={[0, 100]} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="value" fill={COLORS.darkOrange} radius={[8, 8, 0, 0]} isAnimationActive={false} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Resource Distribution Pie Chart */}
                <div className="chart-card pie-chart-card">
                    <h3>Resource Distribution</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <Pie
                                data={resourceDistributionData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, value }) => `${name}: ${value}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                <Cell fill={COLORS.orange} />
                                <Cell fill={COLORS.green} />
                                <Cell fill={COLORS.lightBlue} />
                            </Pie>
                            <Tooltip content={<PieTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Combined Metrics Chart */}
            {metrics.cpu && metrics.mem && metrics.disk &&
                metrics.cpu.length > 0 && metrics.mem.length > 0 && metrics.disk.length > 0 && (
                    <div className="large-chart-card">
                        <h3>Combined Metrics Analysis</h3>
                        <ResponsiveContainer width="100%" height={350}>
                            <ComposedChart data={getLatestData(metrics.cpu, 15)}>
                                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBlue} opacity={0.3} />
                                <XAxis
                                    dataKey="time"
                                    tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                                    stroke={COLORS.primary}
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis stroke={COLORS.primary} domain={[0, 100]} yAxisId="left" />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                <Line
                                    yAxisId="left"
                                    type="monotone"
                                    dataKey="value"
                                    stroke={COLORS.orange}
                                    name="CPU"
                                    strokeWidth={2}
                                    dot={false}
                                    isAnimationActive={false}
                                />
                                <Area
                                    yAxisId="left"
                                    type="monotone"
                                    dataKey="value"
                                    stroke={COLORS.green}
                                    fill={COLORS.green}
                                    fillOpacity={0.1}
                                    name="Memory"
                                    isAnimationActive={false}
                                    strokeWidth={2}
                                />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                )}

            {/* Performance Radar Chart */}
            <div className="large-chart-card">
                <h3>Performance Radar</h3>
                <ResponsiveContainer width="100%" height={350}>
                    <RadarChart data={radarData}>
                        <PolarGrid stroke={COLORS.lightBlue} />
                        <PolarAngleAxis dataKey="metric" stroke={COLORS.primary} />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} stroke={COLORS.primary} />
                        <Radar
                            name="Current Usage"
                            dataKey="current"
                            stroke={COLORS.orange}
                            fill={COLORS.orange}
                            fillOpacity={0.6}
                        />
                        <Radar
                            name="Optimal Target"
                            dataKey="optimal"
                            stroke={COLORS.green}
                            fill={COLORS.green}
                            fillOpacity={0.3}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        <Tooltip content={<CustomTooltip />} />
                    </RadarChart>
                </ResponsiveContainer>
            </div>

            {/* Network Chart */}
            {metrics.network && metrics.network.length > 0 && (
                <div className="large-chart-card">
                    <h3>Network I/O Activity</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <ComposedChart data={getLatestData(metrics.network, 15)}>
                            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightBlue} opacity={0.3} />
                            <XAxis
                                dataKey="time"
                                tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                                stroke={COLORS.primary}
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis stroke={COLORS.primary} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />
                            <Line
                                type="monotone"
                                dataKey="rx"
                                stroke={COLORS.darkOrange}
                                name="Received (MB/s)"
                                strokeWidth={2}
                                dot={false}
                                isAnimationActive={false}
                            />
                            <Line
                                type="monotone"
                                dataKey="tx"
                                stroke={COLORS.lightBlue}
                                name="Transmitted (MB/s)"
                                strokeWidth={2}
                                dot={false}
                                isAnimationActive={false}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}
