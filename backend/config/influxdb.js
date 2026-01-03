const { InfluxDB } = require('influx');
require('dotenv').config();

const influxClient = new InfluxDB({
    host: process.env.INFLUX_HOST,
    port: process.env.INFLUX_PORT,
    database: process.env.INFLUX_DB,
    username: process.env.INFLUX_USER || undefined,
    password: process.env.INFLUX_PASS || undefined,
});

// Test connection
influxClient.ping(5000).then(hosts => {
    console.log('InfluxDB Connection Successful');
    console.log(`Connected to hosts: ${hosts}`);
}).catch(err => {
    console.error('InfluxDB Connection Error:', err);
});

module.exports = influxClient;
