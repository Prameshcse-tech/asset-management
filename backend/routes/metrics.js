const express = require('express');
const router = express.Router();
const influx = require('../config/influxdb');

// Get metrics from InfluxDB
router.get('/', async (req, res) => {
    try {
        const query = `SELECT * FROM end_user_monitoring LIMIT 10`;
        const result = await influx.query(query);
        res.json({
            success: true,
            data: result,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message,
        });
    }
});

// Write sample metric to InfluxDB
router.post('/write', async (req, res) => {
    try {
        const { measurement, tags, fields } = req.body;

        await influx.writePoints(
            [
                {
                    measurement: measurement || 'system_metrics',
                    tags: tags || { host: 'server01' },
                    fields: fields || { value: 1 },
                    timestamp: new Date(),
                },
            ],
            {
                database: process.env.INFLUX_DB,
            }
        );

        res.json({
            success: true,
            message: 'Metric written successfully',
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message,
        });
    }
});

module.exports = router;
