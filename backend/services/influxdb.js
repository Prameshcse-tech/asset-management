import { InfluxDB } from "influx";
import dotenv from "dotenv";

dotenv.config();

export const influx = new InfluxDB({
    host: process.env.INFLUX_HOST || "195.201.164.158",
    port: process.env.INFLUX_PORT || 9086,
    database: process.env.INFLUX_DB || "end_user_monitoring",
    username: process.env.INFLUX_USER || "",
    password: process.env.INFLUX_PASS || "",
    precision: "ms",
    timeout: 10000,
});

export async function testConnection() {
    try {
        const names = await influx.getDatabaseNames();
        console.log(`✅ InfluxDB Connected - Database: ${process.env.INFLUX_DB}`);
        console.log(`📊 Available databases: ${names.join(", ")}`);
        return true;
    } catch (error) {
        console.error(`❌ InfluxDB Connection Failed: ${error.message}`);
        console.log(`⚠️  Retrying in 5 seconds...`);
        setTimeout(testConnection, 5000);
        return false;
    }
}
