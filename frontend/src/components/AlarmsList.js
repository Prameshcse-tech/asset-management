import React from 'react';
import '../styles/AlarmsList.css';

function AlarmsList({ alarms }) {
    if (!alarms || alarms.length === 0) {
        return <div className="no-alarms">No alarms</div>;
    }

    return (
        <div className="alarms-list">
            {alarms.slice(0, 10).map(alarm => (
                <div key={alarm.id} className={`alarm-item severity-${alarm.severity}`}>
                    <div className="alarm-icon">
                        {alarm.severity === 'critical' && '🔴'}
                        {alarm.severity === 'major' && '🟠'}
                        {alarm.severity === 'minor' && '🟡'}
                    </div>
                    <div className="alarm-content">
                        <div className="alarm-title">{alarm.type}</div>
                        <div className="alarm-system">{alarm.system}</div>
                        <div className="alarm-message">{alarm.message}</div>
                    </div>
                    <div className="alarm-time">
                        {new Date(alarm.timestamp).toLocaleTimeString()}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default AlarmsList;
