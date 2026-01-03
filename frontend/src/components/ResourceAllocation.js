import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';
import '../styles/ResourceAllocation.css';

export const ResourceAllocation = ({ orgMetrics }) => {
    const allocationData = useMemo(() => {
        if (!orgMetrics || orgMetrics.length === 0) return [];

        return orgMetrics.map((org) => ({
            name: org.organization || 'Unknown',
            value: Math.round((org.avg_cpu_percent + org.avg_memory_percent + org.avg_disk_percent) / 3),
            hostCount: org.host_count || 0,
        }));
    }, [orgMetrics]);

    const COLORS = ['#FF986A', '#F16D34', '#161E54', '#4CAF50', '#FFC107', '#2196F3'];

    if (!orgMetrics || orgMetrics.length === 0) {
        return <div className="resource-allocation">No data available</div>;
    }

    const totalResources = allocationData.reduce((sum, item) => sum + item.value, 0);

    return (
        <div className="resource-allocation">
            <div className="allocation-header">
                <h3>🎯 ResourceAllocation</h3>
                <span className="allocation-info">By Organization</span>
            </div>

            <div className="allocation-content">
                <div className="allocation-chart">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={allocationData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, value }) => `${name}: ${value}%`}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {allocationData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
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
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="allocation-details">
                    <h4>Distribution Summary</h4>
                    <div className="allocation-list">
                        {allocationData.map((item, idx) => (
                            <div key={idx} className="allocation-item">
                                <div className="allocation-color" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                                <div className="allocation-info-text">
                                    <p className="org-name">{item.name}</p>
                                    <p className="org-stat">{item.hostCount} hosts</p>
                                </div>
                                <div className="allocation-percent">
                                    <strong>{item.value}%</strong>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="allocation-total">
                        <span>Total Resource Usage</span>
                        <strong>{totalResources}%</strong>
                    </div>
                </div>
            </div>
        </div>
    );
};
