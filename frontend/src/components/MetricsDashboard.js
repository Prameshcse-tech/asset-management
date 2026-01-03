import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MetricsDashboard.css';

function MetricsDashboard() {
    const [metrics, setMetrics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [newMetric, setNewMetric] = useState({
        measurement: 'cpu_usage',
        value: 50,
    });

    useEffect(() => {
        fetchMetrics();
    }, []);

    const fetchMetrics = async () => {
        try {
            const response = await axios.get('/api/metrics');
            setMetrics(response.data.data || []);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching metrics:', err);
            setError('Failed to fetch metrics. Make sure InfluxDB is connected.');
            setLoading(false);
        }
    };

    const handleWriteMetric = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/metrics/write', {
                measurement: newMetric.measurement,
                tags: { host: 'dashboard' },
                fields: { value: parseFloat(newMetric.value) },
            });
            alert('Metric written successfully!');
            setNewMetric({ measurement: 'cpu_usage', value: 50 });
            fetchMetrics();
        } catch (err) {
            alert('Failed to write metric');
        }
    };

    if (loading) return <div className="loading">Loading metrics...</div>;

    return (
        <div className="metrics-container">
            <div className="metrics-form">
                <h3>Write New Metric to InfluxDB</h3>
                <form onSubmit={handleWriteMetric}>
                    <input
                        type="text"
                        placeholder="Measurement Name"
                        value={newMetric.measurement}
                        onChange={(e) => setNewMetric({ ...newMetric, measurement: e.target.value })}
                        required
                    />
                    <input
                        type="number"
                        placeholder="Value"
                        step="0.1"
                        value={newMetric.value}
                        onChange={(e) => setNewMetric({ ...newMetric, value: e.target.value })}
                        required
                    />
                    <button type="submit" className="btn-primary">Write Metric</button>
                </form>
            </div>

            {error && <div className="error">{error}</div>}

            <div className="metrics-info">
                <h3>Recent Metrics</h3>
                {metrics.length === 0 ? (
                    <p>No metrics available. Write some metrics to see them here.</p>
                ) : (
                    <div className="metrics-display">
                        <pre>{JSON.stringify(metrics, null, 2)}</pre>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MetricsDashboard;
