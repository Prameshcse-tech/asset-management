import React from 'react';
import '../styles/SummaryCards.css';

function SummaryCards({ summary }) {
    if (!summary) return null;

    return (
        <div className="summary-cards">
            <div className="card card-total">
                <div className="card-icon">📊</div>
                <div className="card-content">
                    <h4>Total Systems</h4>
                    <p className="value">{summary.total}</p>
                </div>
            </div>

            <div className="card card-online">
                <div className="card-icon">✅</div>
                <div className="card-content">
                    <h4>Online</h4>
                    <p className="value">{summary.online}</p>
                    <small>{summary.total > 0 ? ((summary.online / summary.total) * 100).toFixed(1) : 0}%</small>
                </div>
            </div>

            <div className="card card-offline">
                <div className="card-icon">❌</div>
                <div className="card-content">
                    <h4>Offline</h4>
                    <p className="value">{summary.offline}</p>
                </div>
            </div>

            <div className="card card-cpu">
                <div className="card-icon">⚡</div>
                <div className="card-content">
                    <h4>Avg CPU</h4>
                    <p className="value">{summary.avgCpu}%</p>
                    <div className="progress-bar">
                        <div className="progress" style={{ width: `${summary.avgCpu}%` }}></div>
                    </div>
                </div>
            </div>

            <div className="card card-memory">
                <div className="card-icon">💾</div>
                <div className="card-content">
                    <h4>Avg Memory</h4>
                    <p className="value">{summary.avgMem}%</p>
                    <div className="progress-bar">
                        <div className="progress" style={{ width: `${summary.avgMem}%` }}></div>
                    </div>
                </div>
            </div>

            <div className="card card-alarms">
                <div className="card-icon">🚨</div>
                <div className="card-content">
                    <h4>Alarms</h4>
                    <div className="alarms-breakdown">
                        <span className="critical">{summary.criticalAlarms} Critical</span>
                        <span className="major">{summary.majorAlarms} Major</span>
                        <span className="minor">{summary.minorAlarms} Minor</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SummaryCards;
