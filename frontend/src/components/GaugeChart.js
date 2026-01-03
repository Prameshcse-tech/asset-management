import React from 'react';
import '../styles/GaugeChart.css';

export function GaugeChart({ value = 0, label = 'Metric', color = '#FF986A', threshold = 80 }) {
    const normalizedValue = Math.min(100, Math.max(0, value));
    const circumference = 2 * Math.PI * 45; // radius = 45
    const strokeDashoffset = circumference - (normalizedValue / 100) * circumference;

    const getGaugeColor = (val) => {
        if (val > threshold) return '#d9493f'; // Red
        if (val > 60) return '#FF986A'; // Orange
        return '#08CB00'; // Green
    };

    const gaugeColor = getGaugeColor(normalizedValue);

    return (
        <div className="gauge-card">
            <h4>{label}</h4>
            <svg className="gauge-svg" viewBox="0 0 120 120">
                {/* Background circle */}
                <circle
                    cx="60"
                    cy="60"
                    r="45"
                    fill="none"
                    stroke="rgba(187, 224, 239, 0.3)"
                    strokeWidth="8"
                />
                {/* Gauge arc */}
                <circle
                    cx="60"
                    cy="60"
                    r="45"
                    fill="none"
                    stroke={gaugeColor}
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    style={{
                        transform: 'rotate(-90deg)',
                        transformOrigin: '60px 60px',
                        transition: 'stroke-dashoffset 0.5s ease, stroke 0.3s ease',
                    }}
                />
                {/* Center text */}
                <text x="60" y="60" textAnchor="middle" dominantBaseline="middle" className="gauge-text">
                    {Math.round(normalizedValue)}%
                </text>
            </svg>
            <div className="gauge-ranges">
                <span className="range good">Good</span>
                <span className="range warning">Warning</span>
                <span className="range critical">Critical</span>
            </div>
        </div>
    );
}
