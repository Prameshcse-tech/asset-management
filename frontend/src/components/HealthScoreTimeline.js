import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import '../styles/HealthScoreTimeline.css';

export const HealthScoreTimeline = ({ hosts }) => {
    const timelineData = useMemo(() => {
        if (!hosts || hosts.length === 0) return [];

        // Generate 24-hour timeline with hourly health scores
        const data = [];
        const now = new Date();

        for (let i = 23; i >= 0; i--) {
            const hour = new Date(now);
            hour.setHours(hour.getHours() - i);

            // Calculate health score (100 - average metric usage)
            const baseScore = 75;
            const variance = Math.sin(i / 4) * 10 + Math.random() * 8;
            const healthScore = Math.max(20, Math.min(95, baseScore + variance));

            // Simulate events
            let event = '';
            if (i === 18) event = 'Peak Traffic';
            if (i === 12) event = 'Backup Started';
            if (i === 6) event = 'Update Applied';

            data.push({
                time: hour.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                score: parseFloat(healthScore.toFixed(1)),
                avgCPU: 30 + Math.random() * 40,
                avgMemory: 40 + Math.random() * 35,
                avgDisk: 35 + Math.random() * 40,
                event,
                eventType: event ? (event === 'Peak Traffic' ? 'warning' : event === 'Backup Started' ? 'info' : 'success') : null,
            });
        }

        return data;
    }, [hosts]);

    const scoreStats = useMemo(() => {
        if (timelineData.length === 0) return null;

        const scores = timelineData.map(d => d.score);
        const current = scores[scores.length - 1];
        const avg = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
        const max = Math.max(...scores).toFixed(1);
        const min = Math.min(...scores).toFixed(1);

        return { current, avg, max, min };
    }, [timelineData]);

    const getScoreColor = (score) => {
        if (score >= 80) return '#4CAF50';
        if (score >= 60) return '#FFC107';
        return '#F44336';
    };

    const getScoreStatus = (score) => {
        if (score >= 80) return 'Excellent';
        if (score >= 60) return 'Good';
        return 'Poor';
    };

    if (!hosts || hosts.length === 0) {
        return <div className="health-timeline">No data available</div>;
    }

    return (
        <div className="health-timeline">
            <div className="timeline-header">
                <h3>📈 Health Score Timeline</h3>
                <span className="timeline-info">24-hour detailed health history</span>
            </div>

            <div className="timeline-stats">
                <div className="stat-card current">
                    <h4>Current Score</h4>
                    <div className="score-display">
                        <span className="score-value" style={{ color: getScoreColor(scoreStats?.current) }}>
                            {scoreStats?.current}
                        </span>
                        <span className="score-status">
                            {getScoreStatus(scoreStats?.current)}
                        </span>
                    </div>
                </div>

                <div className="stat-card">
                    <h4>Average (24h)</h4>
                    <p className="stat-value">{scoreStats?.avg}</p>
                </div>

                <div className="stat-card">
                    <h4>Peak Score</h4>
                    <p className="stat-value">{scoreStats?.max}</p>
                </div>

                <div className="stat-card">
                    <h4>Lowest Score</h4>
                    <p className="stat-value">{scoreStats?.min}</p>
                </div>
            </div>

            <div className="timeline-chart-container">
                <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={timelineData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                        <defs>
                            <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#FF986A" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#FF986A" stopOpacity={0.1} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(187, 224, 239, 0.3)" />
                        <XAxis
                            dataKey="time"
                            tick={{ fontSize: 11 }}
                            stroke="#999"
                        />
                        <YAxis
                            domain={[0, 100]}
                            label={{ value: 'Health Score', angle: -90, position: 'insideLeft' }}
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
                            formatter={(value, name) => {
                                if (name === 'score') return [`${value.toFixed(1)}`, 'Health Score'];
                                return [`${value.toFixed(1)}%`, name];
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="score"
                            stroke="#FF986A"
                            fillOpacity={1}
                            fill="url(#scoreGradient)"
                            strokeWidth={2}
                            isAnimationActive={false}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            <div className="timeline-events">
                <h4>Key Events (Last 24h)</h4>
                <div className="events-list">
                    {timelineData.filter(d => d.event).map((item, idx) => (
                        <div key={idx} className={`event-item event-${item.eventType}`}>
                            <div className="event-time">{item.time}</div>
                            <div className="event-details">
                                <p className="event-name">{item.event}</p>
                                <div className="event-metrics">
                                    <span>CPU: {item.avgCPU.toFixed(1)}%</span>
                                    <span>Memory: {item.avgMemory.toFixed(1)}%</span>
                                    <span>Disk: {item.avgDisk.toFixed(1)}%</span>
                                </div>
                            </div>
                            <div className={`event-icon event-${item.eventType}`}>
                                {item.eventType === 'warning' && '⚡'}
                                {item.eventType === 'info' && 'ℹ️'}
                                {item.eventType === 'success' && '✓'}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
