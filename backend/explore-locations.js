import { influx } from "./services/influxdb.js";

async function exploreLocationData() {
    try {
        console.log("🔍 Exploring location data in InfluxDB...\n");

        // First, let's see all tag keys in the system measurement
        console.log("📊 Checking tag keys in 'system' measurement:");
        const tagKeysQuery = `SHOW TAG KEYS FROM system LIMIT 30`;
        const tagKeys = await influx.query(tagKeysQuery);
        console.log("Available tags:", tagKeys.map(t => t.tagKey));
        console.log("\n");

        // Now let's get some sample data with all fields
        console.log("📍 Fetching sample system records with location data:");
        const sampleQuery = `
            SELECT host, department, floor, region, city, building, latitude, longitude, customer_name, time
            FROM system
            LIMIT 10
        `;

        const results = await influx.query(sampleQuery);

        if (results && results.length > 0) {
            console.log(`✅ Found ${results.length} records\n`);

            // Group by customer_name to show organization data
            const byOrg = {};
            results.forEach(row => {
                const org = row.customer_name || "Unknown";
                if (!byOrg[org]) byOrg[org] = [];
                byOrg[org].push(row);
            });

            Object.entries(byOrg).forEach(([org, records]) => {
                console.log(`\n🏢 Organization: ${org}`);
                console.log(`   Records: ${records.length}`);
                if (records.length > 0) {
                    const r = records[0];
                    console.log(`   Sample Record:`);
                    console.log(`   - Host: ${r.host}`);
                    console.log(`   - Department: ${r.department}`);
                    console.log(`   - Floor: ${r.floor}`);
                    console.log(`   - Building: ${r.building}`);
                    console.log(`   - City: ${r.city}`);
                    console.log(`   - Region: ${r.region}`);
                    console.log(`   - Latitude: ${r.latitude}`);
                    console.log(`   - Longitude: ${r.longitude}`);
                }
            });
        } else {
            console.log("❌ No data found in system measurement");
        }

        console.log("\n\n📌 Checking for locations with NULL coordinates:");
        const nullCoordQuery = `
            SELECT host, city, building, latitude, longitude, customer_name
            FROM system
            WHERE latitude = '' OR longitude = ''
            LIMIT 5
        `;

        const nullResults = await influx.query(nullCoordQuery);
        if (nullResults && nullResults.length > 0) {
            console.log(`Found ${nullResults.length} records with NULL/empty coordinates`);
            console.log("These might need default values based on building/city");
        }

    } catch (err) {
        console.error("❌ Error exploring data:", err.message);
    }

    process.exit(0);
}

exploreLocationData();
