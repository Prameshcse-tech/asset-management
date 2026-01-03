import React, { useMemo } from 'react';
import '../styles/ResourceFlowVisualization.css';

export function ResourceFlowVisualization({ data = {} }) {
    const { summary = {}, hosts = [], orgMetrics = {} } = data;

    const flowData = useMemo(() => {
        if (!hosts || hosts.length === 0) {
            return { total: 0, orgs: {}, labs: {} };
        }

        const totalCPU = hosts.reduce((sum, h) => sum + (h.cpu || 0), 0);
        const totalMemory = hosts.reduce((sum, h) => sum + (h.memory || 0), 0);
        const totalDisk = hosts.reduce((sum, h) => sum + (h.disk || 0), 0);
        const avgMetrics = (totalCPU + totalMemory + totalDisk) / 3;

        const orgs = {};
        const labs = {};

        hosts.forEach((host) => {
            const org = host.organization || 'Unassigned';
            const lab = host.lab || 'Unassigned';

            if (!orgs[org]) {
                orgs[org] = { cpu: 0, memory: 0, disk: 0, count: 0 };
            }
            orgs[org].cpu += host.cpu || 0;
            orgs[org].memory += host.memory || 0;
            orgs[org].disk += host.disk || 0;
            orgs[org].count += 1;

            if (!labs[lab]) {
                labs[lab] = { cpu: 0, memory: 0, disk: 0, count: 0 };
            }
            labs[lab].cpu += host.cpu || 0;
            labs[lab].memory += host.memory || 0;
            labs[lab].disk += host.disk || 0;
            labs[lab].count += 1;
        });

        return { total: avgMetrics, orgs, labs, hostCount: hosts.length };
    }, [hosts]);

    const getResourceColor = (value, max) => {
        const ratio = value / max;
        if (ratio < 0.33) return '#08CB00';
        if (ratio < 0.66) return '#FF986A';
        return '#d9493f';
    };

    const maxOrgValue = useMemo(() => {
        return Math.max(...Object.values(flowData.orgs).map((o) => (o.cpu + o.memory + o.disk) / 3), 1);
    }, [flowData]);

    const maxLabValue = useMemo(() => {
        return Math.max(...Object.values(flowData.labs).map((l) => (l.cpu + l.memory + l.disk) / 3), 1);
    }, [flowData]);

    if (!flowData || flowData.hostCount === 0) {
        return <div className="resource-flow-container">No data available</div>;
    }

    return (
        <div className="resource-flow-container">
            <h3>🔄 Resource Flow Hierarchy</h3>

            <div className="flow-diagram">
                {/* Total Resources */}
                <div className="flow-level total-level">
                    <div className="flow-node total-node">
                        <div className="node-icon">📊</div>
                        <div className="node-label">Total Infrastructure</div>
                        <div className="node-value">{flowData.hostCount} Hosts</div>
                        <div className="node-metrics">
                            <span>CPU: {(flowData.total || 0).toFixed(1)}%</span>
                        </div>
                    </div>
                </div>

                {/* Arrow down */}
                <div className="flow-arrow">↓</div>

                {/* Organizations Level */}
                <div className="flow-level">
                    <h4 className="level-title">Organizations</h4>
                    <div className="nodes-grid org-grid">
                        {Object.entries(flowData.orgs).map(([orgName, orgData]) => {
                            const avgMetric = (orgData.cpu + orgData.memory + orgData.disk) / 3;
                            const nodeSize = Math.max(80, Math.min(140, (avgMetric / maxOrgValue) * 140));
                            const color = getResourceColor(avgMetric, maxOrgValue);

                            return (
                                <div key={orgName} className="flow-node org-node" style={{ '--node-color': color }}>
                                    <div className="node-icon">🏢</div>
                                    <div className="node-label">{orgName}</div>
                                    <div className="node-value">{orgData.count} Hosts</div>
                                    <div className="node-metrics">
                                        <span title={`CPU: ${orgData.cpu.toFixed(1)}%`}>CPU: {orgData.cpu.toFixed(1)}%</span>
                                        <span title={`Memory: ${orgData.memory.toFixed(1)}%`}>Mem: {orgData.memory.toFixed(1)}%</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Arrow down */}
                <div className="flow-arrow">↓</div>

                {/* Labs Level */}
                <div className="flow-level">
                    <h4 className="level-title">Labs</h4>
                    <div className="nodes-grid lab-grid">
                        {Object.entries(flowData.labs).map(([labName, labData]) => {
                            const avgMetric = (labData.cpu + labData.memory + labData.disk) / 3;
                            const color = getResourceColor(avgMetric, maxLabValue);

                            return (
                                <div key={labName} className="flow-node lab-node" style={{ '--node-color': color }}>
                                    <div className="node-icon">🔬</div>
                                    <div className="node-label">{labName}</div>
                                    <div className="node-value">{labData.count} Hosts</div>
                                    <div className="node-metrics">
                                        <span title={`CPU: ${labData.cpu.toFixed(1)}%`}>CPU: {labData.cpu.toFixed(1)}%</span>
                                        <span title={`Memory: ${labData.memory.toFixed(1)}%`}>Mem: {labData.memory.toFixed(1)}%</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="flow-legend">
                <h4>Resource Level Indicators:</h4>
                <div className="legend-grid">
                    <div className="legend-item">
                        <div className="legend-dot" style={{ backgroundColor: '#08CB00' }}></div>
                        <span>Low Usage (&lt;33%)</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-dot" style={{ backgroundColor: '#FF986A' }}></div>
                        <span>Medium Usage (33-66%)</span>
                    </div>
                    <div className="legend-item">
                        <div className="legend-dot" style={{ backgroundColor: '#d9493f' }}></div>
                        <span>High Usage (&gt;66%)</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
