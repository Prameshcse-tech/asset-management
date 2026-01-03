import React from 'react';
import './HealthStatus.css';

function HealthStatus({ status }) {
    const isHealthy = status && status.includes('running');

    return (
        <div className={`health-status ${isHealthy ? 'healthy' : 'unhealthy'}`}>
            <span className="status-dot"></span>
            <span className="status-text">
                {status || 'Checking server status...'}
            </span>
        </div>
    );
}

export default HealthStatus;
