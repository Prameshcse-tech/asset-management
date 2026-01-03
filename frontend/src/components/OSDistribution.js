import React from 'react';
import '../styles/OSDistribution.css';

function OSDistribution({ data }) {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    return (
        <div className="os-distribution">
            <div className="os-list">
                {data.map(item => (
                    <div key={item.name} className="os-item">
                        <div className="os-info">
                            <span className="os-name">{item.name}</span>
                            <span className="os-count">{item.value} systems</span>
                        </div>
                        <div className="os-bar">
                            <div
                                className="os-fill"
                                style={{ width: `${(item.value / total) * 100}%` }}
                            ></div>
                        </div>
                        <span className="os-percentage">
                            {((item.value / total) * 100).toFixed(1)}%
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default OSDistribution;
