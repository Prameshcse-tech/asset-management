import React, { useState } from 'react';
import axios from 'axios';
import '../styles/OrganizationsView.css';

function OrganizationsView({ organizations, onSelectHost }) {
    const [selectedOrg, setSelectedOrg] = useState(null);
    const [orgHosts, setOrgHosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedHost, setSelectedHost] = useState(null);

    const handleOrgClick = async (org) => {
        setSelectedOrg(org);
        setLoading(true);
        try {
            const response = await axios.get(`/api/${org.organization}/hosts`);
            setOrgHosts(response.data.data || []);
        } catch (error) {
            console.error('Failed to fetch organization hosts:', error);
            setOrgHosts([]);
        }
        setLoading(false);
    };

    const handleHostClick = (host) => {
        setSelectedHost(host);
        onSelectHost(selectedOrg.organization, host.name);
    };

    const handleBackClick = () => {
        setSelectedOrg(null);
        setSelectedHost(null);
        setOrgHosts([]);
    };

    if (selectedHost) {
        return null; // Parent component will handle the detailed view
    }

    if (selectedOrg && !selectedHost) {
        return (
            <div className="org-details-view">
                <div className="org-details-header">
                    <button className="back-btn" onClick={handleBackClick}>← Back to Organizations</button>
                    <h2>{selectedOrg.organization} - Components</h2>
                </div>

                {loading ? (
                    <div className="loading">Loading components...</div>
                ) : (
                    <div className="hosts-grid">
                        {orgHosts.length > 0 ? (
                            orgHosts.map(host => (
                                <div
                                    key={host.id}
                                    className={`host-card status-${host.status}`}
                                    onClick={() => handleHostClick(host)}
                                >
                                    <div className="host-header">
                                        <h3>{host.name}</h3>
                                        <span className={`status-badge ${host.status}`}>
                                            {host.status.toUpperCase()}
                                        </span>
                                    </div>

                                    <div className="host-metrics">
                                        <div className="metric">
                                            <span className="metric-label">CPU</span>
                                            <span className={`metric-value ${host.cpu > 75 ? 'warning' : ''}`}>
                                                {host.cpu}%
                                            </span>
                                        </div>
                                        <div className="metric">
                                            <span className="metric-label">Memory</span>
                                            <span className={`metric-value ${host.mem > 75 ? 'warning' : ''}`}>
                                                {host.mem}%
                                            </span>
                                        </div>
                                        <div className="metric">
                                            <span className="metric-label">Disk</span>
                                            <span className={`metric-value ${host.disk > 75 ? 'warning' : ''}`}>
                                                {host.disk}%
                                            </span>
                                        </div>
                                    </div>

                                    <div className="host-health">
                                        <span className={`health-indicator ${host.health}`}>
                                            {host.health.toUpperCase()}
                                        </span>
                                        <span className="lab-info">Lab: {host.lab}</span>
                                    </div>

                                    <div className="host-footer">
                                        <small>Uptime: {host.uptimeFormatted}</small>
                                        <span className="click-hint">Click for details →</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-data">No components found</div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="organizations-view">
            <h2>All Organizations Overview</h2>
            <p className="org-subtitle">Click on any organization to view its components</p>
            <div className="org-grid">
                {organizations.map(org => (
                    <div
                        key={org.organization}
                        className={`org-card status-${org.status}`}
                        onClick={() => handleOrgClick(org)}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className="org-header">
                            <h3>{org.organization}</h3>
                            <span className={`status-badge ${org.status}`}>{org.status.toUpperCase()}</span>
                        </div>
                        <div className="org-stats">
                            <div className="stat">
                                <span className="label">Total Systems</span>
                                <span className="value">{org.totalSystems}</span>
                            </div>
                            <div className="stat">
                                <span className="label">Online</span>
                                <span className="value online">{org.onlineSystems}</span>
                            </div>
                            <div className="stat">
                                <span className="label">Offline</span>
                                <span className="value offline">{org.offlineSystems}</span>
                            </div>
                            <div className="stat">
                                <span className="label">Availability</span>
                                <span className="value">{org.availability}%</span>
                            </div>
                        </div>
                        <div className="org-footer">
                            <small>Last heartbeat: {org.lastHeartbeat ? new Date(org.lastHeartbeat).toLocaleString() : 'N/A'}</small>
                            <span className="view-hint">View Components →</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default OrganizationsView;
