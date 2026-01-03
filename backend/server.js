import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { influx, testConnection } from "./services/influxdb.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Test InfluxDB v1 connection at startup
testConnection();

// =====================================================
// DATA CACHE - Updated every 30 seconds
// =====================================================
const dataCache = {
    summary: null,
    hosts: null,
    osDistribution: null,
    labs: null,
    alarms: null,
    topology: null,
    businessTopology: null,
    layers: null,
    organizations: null,
    lastUpdate: null,
};

// =====================================================
// Utility Functions
// =====================================================

function calculateHealth(cpu, mem, disk) {
    const avg = (cpu + mem + disk) / 3;
    if (avg >= 90) return "critical";
    if (avg >= 75) return "warning";
    return "good";
}

// ❤️ THIS IS THE CORRECT COMPANY LOGIC → 15 MIN WINDOW
function isOnline(timestamp) {
    if (!timestamp) return false;
    const diffMinutes = (Date.now() - new Date(timestamp).getTime()) / 60000;
    return diffMinutes <= 15;
}

function formatUptime(sec) {
    if (!sec) return "N/A";
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    return `${d}d ${h}h`;
}

// =====================================================
// BACKGROUND DATA FETCH FUNCTIONS
// =====================================================

// ============= SUMMARY =============
// Generic function to fetch summary data for any organization
async function fetchSummaryDataForOrg(orgPattern) {
    try {
        const cpuQuery = `
      SELECT LAST("usage_user") AS cpu, host, time
      FROM cpu
      WHERE customer_name =~ /(?i)${orgPattern}/
      GROUP BY host
    `;

        const memQuery = `
      SELECT LAST("used_percent") AS mem, host, time
      FROM mem
      WHERE customer_name =~ /(?i)${orgPattern}/
      GROUP BY host
    `;

        const diskQuery = `
      SELECT LAST("used_percent") AS disk, host, time
      FROM disk
      WHERE customer_name =~ /(?i)${orgPattern}/ AND path='/'
      GROUP BY host
    `;

        // ❤️ SYSTEM measurement = TRUE HEARTBEAT
        const systemQuery = `
      SELECT LAST("uptime") AS uptime, host, time
      FROM system
      WHERE customer_name =~ /(?i)${orgPattern}/
      GROUP BY host
    `;

        const [cpuRows, memRows, diskRows, systemRows] = await Promise.all([
            influx.query(cpuQuery),
            influx.query(memQuery),
            influx.query(diskQuery),
            influx.query(systemQuery),
        ]);

        const hostMap = new Map();

        // System heartbeat sets lastSeen (ONLY THIS)
        systemRows.forEach((r) => {
            hostMap.set(r.host, {
                cpu: 0,
                mem: 0,
                disk: 0,
                lastSeen: r.time,
            });
        });

        cpuRows.forEach((r) => {
            if (hostMap.has(r.host)) {
                hostMap.get(r.host).cpu = r.cpu || 0;
            }
        });

        memRows.forEach((r) => {
            if (hostMap.has(r.host)) {
                hostMap.get(r.host).mem = r.mem || 0;
            }
        });

        diskRows.forEach((r) => {
            if (hostMap.has(r.host)) {
                hostMap.get(r.host).disk = r.disk || 0;
            }
        });

        const hosts = Array.from(hostMap.values());
        const total = hosts.length;

        const online = hosts.filter((h) => isOnline(h.lastSeen)).length;
        const offline = total - online;

        const avgCpu =
            total > 0
                ? Math.round(hosts.reduce((s, h) => s + (h.cpu || 0), 0) / total)
                : 0;

        const avgMem =
            total > 0
                ? Math.round(hosts.reduce((s, h) => s + (h.mem || 0), 0) / total)
                : 0;

        const availability = total > 0 ? Math.round((online / total) * 100) : 0;

        const criticalAlarms = hosts.filter(
            (h) => h.cpu >= 90 || h.mem >= 90 || h.disk >= 90
        ).length;

        const majorAlarms = hosts.filter(
            (h) =>
                ((h.cpu >= 75 && h.cpu < 90) ||
                    (h.mem >= 75 && h.mem < 90) ||
                    (h.disk >= 75 && h.disk < 90)) &&
                !(h.cpu >= 90 || h.mem >= 90 || h.disk >= 90)
        ).length;

        const minorAlarms = hosts.filter((h) => !isOnline(h.lastSeen)).length;

        return {
            total,
            online,
            offline,
            maintenance: 0,
            availability,
            avgCpu,
            avgMem,
            criticalAlarms,
            majorAlarms,
            minorAlarms,
        };
    } catch (error) {
        console.error("fetchSummaryData Error:", error.message);
        return null;
    }
}

// MCE-specific wrapper (backward compatibility)
async function fetchSummaryData() {
    return fetchSummaryDataForOrg("MCE");
}

// ============= HOSTS TABLE =============
// Generic function to fetch hosts data for any organization
async function fetchHostsDataForOrg(orgPattern) {
    try {
        const cpuQuery = `
      SELECT LAST("usage_user") AS cpu, host, time 
      FROM cpu 
      WHERE customer_name =~ /(?i)${orgPattern}/
      GROUP BY host
    `;

        const memQuery = `
      SELECT LAST("used_percent") AS mem, host, time 
      FROM mem 
      WHERE customer_name =~ /(?i)${orgPattern}/
      GROUP BY host
    `;

        const diskQuery = `
      SELECT LAST("used_percent") AS disk, host, time 
      FROM disk 
      WHERE customer_name =~ /(?i)${orgPattern}/ AND path='/'
      GROUP BY host
    `;

        // ❤️ TRUE ONLINE CHECK → SYSTEM
        const sysQuery = `
      SELECT LAST("uptime") AS uptime, host, department, floor, time
      FROM system 
      WHERE customer_name =~ /(?i)${orgPattern}/
      GROUP BY host
    `;

        const [cpu, mem, disk, sys] = await Promise.all([
            influx.query(cpuQuery),
            influx.query(memQuery),
            influx.query(diskQuery),
            influx.query(sysQuery),
        ]);

        const hostMap = new Map();

        // System measurement = heartbeat + lab + floor
        sys.forEach((r) => {
            hostMap.set(r.host, {
                id: r.host,
                name: r.host,
                lab: r.department || "Unknown",
                floor: r.floor || "Unknown",
                cpu: 0,
                mem: 0,
                disk: 0,
                uptime: r.uptime || 0,
                lastSeen: r.time, // ONLY system timestamp
            });
        });

        cpu.forEach((r) => {
            if (hostMap.has(r.host)) {
                hostMap.get(r.host).cpu = Math.round(r.cpu || 0);
            }
        });

        mem.forEach((r) => {
            if (hostMap.has(r.host)) {
                hostMap.get(r.host).mem = Math.round(r.mem || 0);
            }
        });

        disk.forEach((r) => {
            if (hostMap.has(r.host)) {
                hostMap.get(r.host).disk = Math.round(r.disk || 0);
            }
        });

        return Array.from(hostMap.values()).map((h) => {
            const online = isOnline(h.lastSeen);
            return {
                ...h,
                status: online ? "online" : "offline",
                health: calculateHealth(h.cpu, h.mem, h.disk),
                uptimeFormatted: formatUptime(h.uptime),
            };
        });
    } catch (error) {
        console.error("fetchHostsDataForOrg Error:", error.message);
        return null;
    }
}

// MCE-specific wrapper (backward compatibility)
async function fetchHostsData() {
    return fetchHostsDataForOrg("MCE");
}

// ============= OS DISTRIBUTION =============
// Generic function
async function fetchOsDistributionForOrg(orgPattern) {
    try {
        const query = `
      SELECT LAST("os_name") AS os, host
      FROM os_info
      WHERE customer_name =~ /(?i)${orgPattern}/
      GROUP BY host
    `;

        const rows = await influx.query(query);
        const osCount = {};

        rows.forEach((r) => {
            const os = r.os || "Unknown";
            osCount[os] = (osCount[os] || 0) + 1;
        });

        return Object.entries(osCount).map(([name, value]) => ({
            name,
            value,
        }));
    } catch (error) {
        console.error("fetchOsDistribution Error:", error.message);
        return null;
    }
}

// MCE-specific wrapper
// MCE-specific wrapper
async function fetchOsDistribution() {
    return fetchOsDistributionForOrg("MCE");
}

// ============= LABS =============
// Generic function
async function fetchLabsForOrg(orgPattern) {
    try {
        const query = `
      SHOW TAG VALUES FROM system
      WITH KEY = "department"
      WHERE customer_name =~ /(?i)${orgPattern}/
    `;

        const results = await influx.query(query);

        const labs = ["All Labs"];
        results.forEach((r) => {
            const value = r.value;
            if (value && !labs.includes(value)) labs.push(value);
        });

        return labs;
    } catch (error) {
        console.error(`fetchLabsForOrg(${orgPattern}) Error:`, error.message);
        return null;
    }
}

// MCE-specific wrapper
async function fetchLabs() {
    return fetchLabsForOrg("MCE");
}

// ============= ALARMS =============
// Generic function for alarms
async function fetchAlarmsForOrg(orgPattern) {
    try {
        const timeRange = "6h";

        const cpuQuery = `
      SELECT usage_user AS value, host, time 
      FROM cpu 
      WHERE customer_name =~ /(?i)${orgPattern}/ AND usage_user > 75
      AND time >= now() - ${timeRange} AND time <= now()
      ORDER BY time DESC LIMIT 50
    `;

        const memQuery = `
      SELECT used_percent AS value, host, time 
      FROM mem 
      WHERE customer_name =~ /(?i)${orgPattern}/ AND used_percent > 75
      AND time >= now() - ${timeRange} AND time <= now()
      ORDER BY time DESC LIMIT 50
    `;

        const [cpuRows, memRows] = await Promise.all([
            influx.query(cpuQuery),
            influx.query(memQuery),
        ]);

        let alarms = [];
        let id = 1;

        cpuRows.forEach((r) => {
            const severity =
                r.value >= 90 ? "critical" : r.value >= 80 ? "major" : "minor";
            alarms.push({
                id: id++,
                system: r.host,
                severity,
                type: "CPU High",
                message: `CPU usage ${Math.round(r.value)}%`,
                timestamp: new Date(r.time).getTime(),
                status: "open",
            });
        });

        memRows.forEach((r) => {
            const severity =
                r.value >= 90 ? "critical" : r.value >= 80 ? "major" : "minor";
            alarms.push({
                id: id++,
                system: r.host,
                severity,
                type: "RAM High",
                message: `Memory usage ${Math.round(r.value)}%`,
                timestamp: new Date(r.time).getTime(),
                status: "open",
            });
        });

        alarms.sort((a, b) => b.timestamp - a.timestamp);
        return alarms.slice(0, 20);
    } catch (error) {
        console.error(`fetchAlarmsForOrg(${orgPattern}) Error:`, error.message);
        return null;
    }
}

// MCE-specific wrapper
async function fetchAlarms() {
    return fetchAlarmsForOrg("MCE");
}

// ============= ORGANIZATIONS AGGREGATION =============
async function fetchAllOrganizations() {
    try {
        const orgMapping = {
            MCE: "MCE",
            AUTOINTELLI: "AUTOINTELLI",
            REDINGTON: "REDINGTON",
            AHS: "AHS",
            KOTAK: "KOTAK",
            KOTAKASSET: "KOTAKASSET",
        };

        const organizations = [];
        const now = Date.now();
        const ONLINE_WINDOW_MS = 15 * 60 * 1000;

        for (const [org, pattern] of Object.entries(orgMapping)) {
            const systemQuery = `
        SELECT LAST("uptime") AS uptime, host, time
        FROM system
        WHERE customer_name =~ /(?i)${pattern}/
        GROUP BY host
      `;

            try {
                const rows = await influx.query(systemQuery);

                const totalSystems = rows.length;
                let onlineSystems = 0;
                let lastHeartbeat = null;

                rows.forEach((r) => {
                    const ts = new Date(r.time).getTime();
                    if (!lastHeartbeat || ts > lastHeartbeat) lastHeartbeat = ts;
                    if (ts >= now - ONLINE_WINDOW_MS) onlineSystems++;
                });

                const offlineSystems = totalSystems - onlineSystems;
                const availability =
                    totalSystems > 0
                        ? Math.round((onlineSystems / totalSystems) * 100)
                        : 0;

                organizations.push({
                    organization: org,
                    totalSystems,
                    onlineSystems,
                    offlineSystems,
                    availability,
                    status:
                        availability >= 80
                            ? "good"
                            : availability >= 50
                                ? "warning"
                                : "critical",
                    lastHeartbeat: lastHeartbeat
                        ? new Date(lastHeartbeat).toISOString()
                        : null,
                });
            } catch (orgError) {
                console.warn(`Warning: Could not fetch data for organization ${org}:`, orgError.message);
                // Still add the org with zero data
                organizations.push({
                    organization: org,
                    totalSystems: 0,
                    onlineSystems: 0,
                    offlineSystems: 0,
                    availability: 0,
                    status: "unknown",
                    lastHeartbeat: null,
                });
            }
        }

        return organizations;
    } catch (err) {
        console.error("fetchAllOrganizations error:", err.message);
        return [];
    }
}

// =====================================================
// CACHE REFRESH
// =====================================================
async function refreshCache() {
    console.log("🔄 Refreshing data cache...");
    const startTime = Date.now();

    const [summary, hosts, osDistribution, labs, alarms, organizations] =
        await Promise.all([
            fetchSummaryData(),
            fetchHostsData(),
            fetchOsDistribution(),
            fetchLabs(),
            fetchAlarms(),
            fetchAllOrganizations(),
        ]);

    dataCache.summary = summary;
    dataCache.hosts = hosts;
    dataCache.osDistribution = osDistribution;
    dataCache.labs = labs;
    dataCache.alarms = alarms;
    dataCache.organizations = organizations;
    dataCache.lastUpdate = new Date();

    const duration = Date.now() - startTime;
    console.log(
        `✅ Cache refreshed in ${duration}ms at ${dataCache.lastUpdate.toLocaleTimeString()}`
    );
}

setInterval(refreshCache, 30000);
refreshCache();

// =====================================================
// API ENDPOINTS
// =====================================================

// Summary
app.get("/api/mce/summary", (req, res) => {
    if (dataCache.summary) {
        res.json({
            success: true,
            data: dataCache.summary,
            lastUpdate: dataCache.lastUpdate,
        });
    } else {
        res.status(503).json({ success: false, error: "Data not yet available" });
    }
});

// Hosts
app.get("/api/mce/hosts", (req, res) => {
    if (dataCache.hosts) {
        const { lab } = req.query;
        let hosts = dataCache.hosts;

        if (lab && lab !== "All Labs") {
            hosts = hosts.filter((h) => h.lab === lab);
        }

        res.json({
            success: true,
            data: hosts,
            lastUpdate: dataCache.lastUpdate,
        });
    } else {
        res.status(503).json({ success: false, error: "Data not yet available" });
    }
});

// OS Distribution
app.get("/api/mce/os-distribution", (req, res) => {
    if (dataCache.osDistribution) {
        res.json({
            success: true,
            data: dataCache.osDistribution,
            lastUpdate: dataCache.lastUpdate,
        });
    } else {
        res.status(503).json({ success: false, error: "Data not yet available" });
    }
});

// Generic endpoint for any organization's OS distribution
app.get("/api/:org/os-distribution", async (req, res) => {
    const org = req.params.org.toUpperCase();
    const orgPatterns = {
        MCE: "MCE",
        AUTOINTELLI: "AUTOINTELLI",
        REDINGTON: "REDINGTON",
        AHS: "AHS",
        KOTAK: "KOTAK",
        KOTAKASSET: "KOTAKASSET",
    };

    const pattern = orgPatterns[org];
    if (!pattern) {
        return res.status(404).json({ error: "Organization not found" });
    }

    try {
        const data = await fetchOsDistributionForOrg(pattern);
        res.json({ success: true, data, lastUpdate: new Date() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Labs
app.get("/api/mce/labs", (req, res) => {
    if (dataCache.labs) {
        res.json({
            success: true,
            data: dataCache.labs,
            lastUpdate: dataCache.lastUpdate,
        });
    } else {
        res.status(503).json({ success: false, error: "Data not yet available" });
    }
});

// Recent Alarms
app.get("/api/mce/alarms/recent", (req, res) => {
    if (dataCache.alarms) {
        res.json({
            success: true,
            data: dataCache.alarms,
            lastUpdate: dataCache.lastUpdate,
        });
    } else {
        res.status(503).json({ success: false, error: "Data not yet available" });
    }
});

// Organizations overview
app.get("/api/organizations", (req, res) => {
    if (dataCache.organizations) {
        res.json({
            organizations: dataCache.organizations,
            lastUpdate: dataCache.lastUpdate,
        });
    } else {
        res.status(503).json({ error: "Organizations data not yet available" });
    }
});

// Get total CPU and Memory usage per organization
app.get("/api/organizations/metrics/aggregate", async (req, res) => {
    try {
        const orgPatterns = {
            MCE: "MCE",
            AUTOINTELLI: "AUTOINTELLI",
            REDINGTON: "REDINGTON",
            AHS: "AHS",
            KOTAK: "KOTAK",
            KOTAKASSET: "KOTAKASSET",
        };

        const organizationMetrics = [];

        for (const [orgName, pattern] of Object.entries(orgPatterns)) {
            try {
                const cpuQuery = `
                    SELECT LAST("usage_user") AS cpu, host
                    FROM cpu
                    WHERE customer_name =~ /(?i)${pattern}/
                    GROUP BY host
                `;

                const memQuery = `
                    SELECT LAST("used_percent") AS mem, host
                    FROM mem
                    WHERE customer_name =~ /(?i)${pattern}/
                    GROUP BY host
                `;

                const [cpuRows, memRows] = await Promise.all([
                    influx.query(cpuQuery),
                    influx.query(memQuery),
                ]);

                const totalCpu = cpuRows.length > 0
                    ? Math.round(cpuRows.reduce((sum, row) => sum + (row.cpu || 0), 0) / cpuRows.length)
                    : 0;

                const totalMem = memRows.length > 0
                    ? Math.round(memRows.reduce((sum, row) => sum + (row.mem || 0), 0) / memRows.length)
                    : 0;

                organizationMetrics.push({
                    name: orgName,
                    cpu: totalCpu,
                    mem: totalMem,
                    hostCount: Math.max(cpuRows.length, memRows.length),
                });
            } catch (err) {
                console.error(`Error fetching metrics for ${orgName}:`, err.message);
                organizationMetrics.push({
                    name: orgName,
                    cpu: 0,
                    mem: 0,
                    hostCount: 0,
                });
            }
        }

        res.json({
            success: true,
            data: organizationMetrics,
            lastUpdate: new Date(),
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Generic endpoint for any organization's summary
app.get("/api/:org/summary", async (req, res) => {
    const org = req.params.org.toUpperCase();
    const orgPatterns = {
        MCE: "MCE",
        AUTOINTELLI: "AUTOINTELLI",
        REDINGTON: "REDINGTON",
        AHS: "AHS",
        KOTAK: "KOTAK",
        KOTAKASSET: "KOTAKASSET",
    };

    const pattern = orgPatterns[org];
    if (!pattern) {
        return res.status(404).json({ error: "Organization not found" });
    }

    try {
        const data = await fetchSummaryDataForOrg(pattern);
        res.json({ success: true, data, lastUpdate: new Date() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Generic endpoint for any organization's hosts
app.get("/api/:org/hosts", async (req, res) => {
    const org = req.params.org.toUpperCase();
    const orgPatterns = {
        MCE: "MCE",
        AUTOINTELLI: "AUTOINTELLI",
        REDINGTON: "REDINGTON",
        AHS: "AHS",
        KOTAK: "KOTAK",
        KOTAKASSET: "KOTAKASSET",
    };

    const pattern = orgPatterns[org];
    if (!pattern) {
        return res.status(404).json({ error: "Organization not found" });
    }

    try {
        const data = await fetchHostsDataForOrg(pattern);
        res.json({ success: true, data, lastUpdate: new Date() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Generic endpoint for any organization's labs
app.get("/api/:org/labs", async (req, res) => {
    const org = req.params.org.toUpperCase();
    const orgPatterns = {
        MCE: "MCE",
        AUTOINTELLI: "AUTOINTELLI",
        REDINGTON: "REDINGTON",
        AHS: "AHS",
        KOTAK: "KOTAK",
        KOTAKASSET: "KOTAKASSET",
    };

    const pattern = orgPatterns[org];
    if (!pattern) {
        return res.status(404).json({ error: "Organization not found" });
    }

    try {
        const data = await fetchLabsForOrg(pattern);
        res.json({ success: true, data, lastUpdate: new Date() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Generic endpoint for any organization's alarms
app.get("/api/:org/alarms/recent", async (req, res) => {
    const org = req.params.org.toUpperCase();
    const orgPatterns = {
        MCE: "MCE",
        AUTOINTELLI: "AUTOINTELLI",
        REDINGTON: "REDINGTON",
        AHS: "AHS",
        KOTAK: "KOTAK",
        KOTAKASSET: "KOTAKASSET",
    };

    const pattern = orgPatterns[org];
    if (!pattern) {
        return res.status(404).json({ error: "Organization not found" });
    }

    try {
        const data = await fetchAlarmsForOrg(pattern);
        res.json({ success: true, data, lastUpdate: new Date() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// =====================================================
// HOST LOCATION DETAILS ENDPOINT
// =====================================================
app.get("/api/:org/host-location/:hostName", async (req, res) => {
    const org = req.params.org.toUpperCase();
    const hostName = req.params.hostName;

    const orgPatterns = {
        MCE: "MCE",
        AUTOINTELLI: "AUTOINTELLI",
        REDINGTON: "REDINGTON",
        AHS: "AHS",
        KOTAK: "KOTAK",
        KOTAKASSET: "KOTAKASSET",
    };

    const pattern = orgPatterns[org];
    if (!pattern) {
        return res.status(404).json({ success: false, error: "Organization not found" });
    }

    try {
        // First, try to get real location data from location measurement
        const locationQuery = `
            SELECT LAST("latitude") AS latitude, LAST("longitude") AS longitude
            FROM location
            WHERE customer_name =~ /(?i)${pattern}/ AND host = '${hostName}'
        `;

        // Get system info for uptime
        const sysQuery = `
            SELECT LAST("uptime") AS uptime
            FROM system 
            WHERE customer_name =~ /(?i)${pattern}/ AND host = '${hostName}'
        `;

        // Query for department tag
        const deptQuery = `
            SELECT LAST("uptime") AS uptime
            FROM system 
            WHERE customer_name =~ /(?i)${pattern}/ AND host = '${hostName}'
            GROUP BY host, department
        `;

        // Query latest metrics for the host
        const cpuQuery = `
            SELECT LAST("usage_user") AS cpu
            FROM cpu 
            WHERE customer_name =~ /(?i)${pattern}/ AND host = '${hostName}'
        `;

        const memQuery = `
            SELECT LAST("used_percent") AS mem
            FROM mem 
            WHERE customer_name =~ /(?i)${pattern}/ AND host = '${hostName}'
        `;

        const diskQuery = `
            SELECT LAST("used_percent") AS disk
            FROM disk 
            WHERE customer_name =~ /(?i)${pattern}/ AND host = '${hostName}' AND path='/'
        `;

        const [locationData, sysData, deptData, cpuData, memData, diskData] = await Promise.all([
            influx.query(locationQuery),
            influx.query(sysQuery),
            influx.query(deptQuery),
            influx.query(cpuQuery),
            influx.query(memQuery),
            influx.query(diskQuery),
        ]);

        if (!sysData || sysData.length === 0) {
            return res.status(404).json({ success: false, error: "Host not found" });
        }

        const sysInfo = sysData[0];
        const deptInfo = deptData && deptData.length > 0 ? deptData[0] : null;
        const cpuInfo = cpuData.length > 0 ? cpuData[0] : null;
        const memInfo = memData.length > 0 ? memData[0] : null;
        const diskInfo = diskData.length > 0 ? diskData[0] : null;

        // Get real coordinates from location measurement, with fallback to default
        const locInfo = locationData && locationData.length > 0 ? locationData[0] : null;
        const latitude = locInfo && locInfo.latitude ? parseFloat(locInfo.latitude) : 28.6139;
        const longitude = locInfo && locInfo.longitude ? parseFloat(locInfo.longitude) : 77.2090;

        // Extract department from tags in query result
        const department = deptInfo && deptInfo.department ? deptInfo.department : "Unknown";
        const floor = deptInfo && deptInfo.floor ? deptInfo.floor : "Unknown";

        // Use current time as lastSeen
        const currentTime = new Date();

        // Build location details response
        const locationDetails = {
            id: hostName,
            name: hostName,
            lab: department,
            floor: floor,
            region: "India",
            city: "Chennai",
            building: "Main Building",
            latitude: latitude,
            longitude: longitude,

            // Real-time metrics
            cpu: Math.round(cpuInfo?.cpu || 0),
            mem: Math.round(memInfo?.mem || 0),
            disk: Math.round(diskInfo?.disk || 0),

            // Status
            status: "online", // Assume online if we got data
            health: calculateHealth(
                cpuInfo?.cpu || 0,
                memInfo?.mem || 0,
                diskInfo?.disk || 0
            ),

            // Timestamps
            lastSeen: currentTime,
            uptime: sysInfo.uptime || 0,
            uptimeFormatted: formatUptime(sysInfo.uptime || 0),

            // Location source (for debugging)
            hasRealLocation: locInfo ? true : false,
        };

        res.json({ success: true, data: locationDetails, lastUpdate: new Date() });
    } catch (error) {
        console.error("Error fetching host location:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Detailed host metrics (time-series data for charts)
app.get("/api/:org/host/:hostname/metrics", async (req, res) => {
    const org = req.params.org.toUpperCase();
    const hostname = req.params.hostname;
    const timeRange = req.query.timeRange || "24h";

    const orgPatterns = {
        MCE: "MCE",
        AUTOINTELLI: "AUTOINTELLI",
        REDINGTON: "REDINGTON",
        AHS: "AHS",
        KOTAK: "KOTAK",
        KOTAKASSET: "KOTAKASSET",
    };

    const pattern = orgPatterns[org];
    if (!pattern) {
        return res.status(404).json({ error: "Organization not found" });
    }

    try {
        const cpuQuery = `
            SELECT "usage_user" AS cpu, time 
            FROM cpu 
            WHERE customer_name =~ /(?i)${pattern}/ AND host='${hostname}'
            AND time >= now() - ${timeRange}
            ORDER BY time DESC
            LIMIT 1000
        `;

        const memQuery = `
            SELECT "used_percent" AS mem, time 
            FROM mem 
            WHERE customer_name =~ /(?i)${pattern}/ AND host='${hostname}'
            AND time >= now() - ${timeRange}
            ORDER BY time DESC
            LIMIT 1000
        `;

        const diskQuery = `
            SELECT "used_percent" AS disk, time 
            FROM disk 
            WHERE customer_name =~ /(?i)${pattern}/ AND host='${hostname}' AND path='/'
            AND time >= now() - ${timeRange}
            ORDER BY time DESC
            LIMIT 1000
        `;

        const netQuery = `
            SELECT "bytes_recv" AS recv, "bytes_sent" AS sent, time 
            FROM net 
            WHERE customer_name =~ /(?i)${pattern}/ AND host='${hostname}'
            AND time >= now() - ${timeRange}
            ORDER BY time DESC
            LIMIT 1000
        `;

        const [cpuData, memData, diskData, netData] = await Promise.all([
            influx.query(cpuQuery),
            influx.query(memQuery),
            influx.query(diskQuery),
            influx.query(netQuery),
        ]);

        // Reverse to get chronological order
        const metrics = {
            cpu: cpuData.reverse().map(r => ({
                time: new Date(r.time).getTime(),
                value: Math.round(r.cpu || 0)
            })),
            mem: memData.reverse().map(r => ({
                time: new Date(r.time).getTime(),
                value: Math.round(r.mem || 0)
            })),
            disk: diskData.reverse().map(r => ({
                time: new Date(r.time).getTime(),
                value: Math.round(r.disk || 0)
            })),
            network: netData.reverse().map(r => ({
                time: new Date(r.time).getTime(),
                recv: r.recv || 0,
                sent: r.sent || 0
            }))
        };

        res.json({ success: true, data: metrics, hostname, timeRange, lastUpdate: new Date() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Host Details
app.get("/api/:org/host/:hostname", async (req, res) => {
    const org = req.params.org.toUpperCase();
    const hostname = req.params.hostname;

    const orgPatterns = {
        MCE: "MCE",
        AUTOINTELLI: "AUTOINTELLI",
        REDINGTON: "REDINGTON",
        AHS: "AHS",
        KOTAK: "KOTAK",
        KOTAKASSET: "KOTAKASSET",
    };

    const pattern = orgPatterns[org];
    if (!pattern) {
        return res.status(404).json({ error: "Organization not found" });
    }

    try {
        const sysQuery = `SELECT LAST("uptime") AS uptime, host, os_name, time FROM system WHERE customer_name =~ /${pattern}/ AND host='${hostname}'`;
        const cpuQuery = `SELECT LAST("usage_user") AS cpu, time FROM cpu WHERE customer_name =~ /${pattern}/ AND host='${hostname}'`;
        const memQuery = `SELECT LAST("used_percent") AS mem, "total" AS total_mem, time FROM mem WHERE customer_name =~ /${pattern}/ AND host='${hostname}'`;
        const diskQuery = `SELECT LAST("used_percent") AS disk, "total" AS total_disk, time FROM disk WHERE customer_name =~ /${pattern}/ AND host='${hostname}' AND path='/'`;

        const [sysData, cpuData, memData, diskData] = await Promise.all([
            influx.query(sysQuery),
            influx.query(cpuQuery),
            influx.query(memQuery),
            influx.query(diskQuery),
        ]);

        if (!sysData || sysData.length === 0) {
            return res.status(404).json({ error: "Host not found" });
        }

        const sys = sysData[0];
        const cpu = cpuData[0] || {};
        const mem = memData[0] || {};
        const disk = diskData[0] || {};

        const hostDetails = {
            hostname,
            cpu: Math.round(cpu.cpu || 0),
            mem: Math.round(mem.mem || 0),
            disk: Math.round(disk.disk || 0),
            uptime: sys.uptime || 0,
            uptimeFormatted: formatUptime(sys.uptime || 0),
            status: isOnline(sys.time) ? "online" : "offline",
            health: calculateHealth(cpu.cpu || 0, mem.mem || 0, disk.disk || 0),
            lastSeen: sys.time,
            totalMem: mem.total_mem || "N/A",
            totalDisk: disk.total_disk || "N/A"
        };

        res.json({ success: true, data: hostDetails, lastUpdate: new Date() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Health Check
app.get("/api/health", async (req, res) => {
    try {
        await influx.getDatabaseNames();
        res.json({ success: true, status: "InfluxDB v1 Connected" });
    } catch (error) {
        res.status(503).json({ success: false, status: "InfluxDB Down" });
    }
});

// START SERVER
app.listen(PORT, () => {
    console.log(`🚀 NOC Dashboard API Server Running at http://localhost:${PORT}`);
    console.log(`📊 Live data refresh enabled - Updates every 30 seconds`);
});
