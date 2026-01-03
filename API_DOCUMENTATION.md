# 📡 API Documentation - Asset Dashboard

## Base URL

```
http://localhost:5000/api
```

## Endpoints Overview

### Health & Status

- `GET /api/health` - Server health check

### Summary Data

- `GET /api/:org/summary` - Organization summary statistics
- `GET /api/mce/summary` - MCE summary (cached)

### Hosts/Components

- `GET /api/:org/hosts` - List all hosts in organization
- `GET /api/mce/hosts` - MCE hosts (cached)
- `GET /api/:org/host/:hostname` - Detailed host information
- `GET /api/:org/host/:hostname/metrics` - Historical metrics data

### Organization Management

- `GET /api/organizations` - List all organizations

### Labs & Departments

- `GET /api/:org/labs` - List labs/departments in organization
- `GET /api/mce/labs` - MCE labs (cached)

### Alarms & Monitoring

- `GET /api/:org/alarms/recent` - Recent alarms for organization
- `GET /api/mce/alarms/recent` - MCE alarms (cached)

---

## Detailed Endpoint Specifications

### 1. Health Check

```http
GET /api/health
```

**Response:**

```json
{
  "success": true,
  "status": "InfluxDB v1 Connected"
}
```

**Error Response:**

```json
{
  "success": false,
  "status": "InfluxDB Down"
}
```

---

### 2. Organization Summary

```http
GET /api/:org/summary
```

**Parameters:**

- `:org` - Organization name (MCE, AUTOINTELLI, REDINGTON, AHS, KOTAK, KOTAKASSET)

**Response:**

```json
{
  "success": true,
  "data": {
    "total": 45,
    "online": 42,
    "offline": 3,
    "maintenance": 0,
    "availability": 93,
    "avgCpu": 52,
    "avgMem": 65,
    "criticalAlarms": 2,
    "majorAlarms": 5,
    "minorAlarms": 3
  },
  "lastUpdate": "2025-12-30T08:51:09.123Z"
}
```

---

### 3. List Hosts

```http
GET /api/:org/hosts?lab=All+Labs
```

**Parameters:**

- `:org` - Organization name
- `lab` (optional) - Filter by lab/department name

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "SERVER-001",
      "name": "SERVER-001",
      "lab": "Lab-A",
      "floor": "3",
      "cpu": 45,
      "mem": 62,
      "disk": 71,
      "uptime": 1296000,
      "lastSeen": "2025-12-30T08:51:00.000Z",
      "status": "online",
      "health": "good",
      "uptimeFormatted": "15d 0h"
    },
    ...
  ],
  "lastUpdate": "2025-12-30T08:51:09.123Z"
}
```

---

### 4. Host Details

```http
GET /api/:org/host/:hostname
```

**Parameters:**

- `:org` - Organization name
- `:hostname` - Host/server name (e.g., SERVER-001)

**Response:**

```json
{
  "success": true,
  "data": {
    "hostname": "SERVER-001",
    "cpu": 45,
    "mem": 62,
    "disk": 71,
    "uptime": 1296000,
    "uptimeFormatted": "15d 0h",
    "status": "online",
    "health": "good",
    "lastSeen": "2025-12-30T08:51:00.000Z",
    "totalMem": "16GB",
    "totalDisk": "500GB"
  },
  "lastUpdate": "2025-12-30T08:51:09.123Z"
}
```

**Error Response (Host Not Found):**

```json
{
  "success": false,
  "error": "Host not found"
}
```

---

### 5. Host Metrics (Time-Series Data)

```http
GET /api/:org/host/:hostname/metrics?timeRange=24h
```

**Parameters:**

- `:org` - Organization name
- `:hostname` - Host/server name
- `timeRange` (optional) - Time range: `1h`, `6h`, `24h` (default), `7d`

**Response:**

```json
{
  "success": true,
  "data": {
    "cpu": [
      {
        "time": 1735549860000,
        "value": 42
      },
      {
        "time": 1735549920000,
        "value": 45
      },
      ...
    ],
    "mem": [
      {
        "time": 1735549860000,
        "value": 58
      },
      ...
    ],
    "disk": [
      {
        "time": 1735549860000,
        "value": 71
      },
      ...
    ],
    "network": [
      {
        "time": 1735549860000,
        "recv": 1024000,
        "sent": 512000
      },
      ...
    ]
  },
  "hostname": "SERVER-001",
  "timeRange": "24h",
  "lastUpdate": "2025-12-30T08:51:09.123Z"
}
```

**Data Points:**

- `cpu[]` - Up to 1000 CPU usage samples
- `mem[]` - Up to 1000 Memory usage samples
- `disk[]` - Up to 1000 Disk usage samples
- `network[]` - Up to 1000 Network I/O samples

---

### 6. List Organizations

```http
GET /api/organizations
```

**Response:**

```json
{
  "organizations": [
    {
      "organization": "MCE",
      "totalSystems": 45,
      "onlineSystems": 42,
      "offlineSystems": 3,
      "availability": 93,
      "status": "good",
      "lastHeartbeat": "2025-12-30T08:51:00.000Z"
    },
    {
      "organization": "AUTOINTELLI",
      "totalSystems": 32,
      "onlineSystems": 24,
      "offlineSystems": 8,
      "availability": 75,
      "status": "warning",
      "lastHeartbeat": "2025-12-30T08:50:30.000Z"
    },
    ...
  ],
  "lastUpdate": "2025-12-30T08:51:09.123Z"
}
```

---

### 7. List Labs

```http
GET /api/:org/labs
```

**Parameters:**

- `:org` - Organization name

**Response:**

```json
{
  "success": true,
  "data": ["All Labs", "Lab-A", "Lab-B", "Lab-C", "Lab-D"],
  "lastUpdate": "2025-12-30T08:51:09.123Z"
}
```

---

### 8. Recent Alarms

```http
GET /api/:org/alarms/recent
```

**Parameters:**

- `:org` - Organization name

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "system": "SERVER-001",
      "severity": "major",
      "type": "CPU High",
      "message": "CPU usage 78%",
      "timestamp": 1735549800000,
      "status": "open"
    },
    {
      "id": 2,
      "system": "SERVER-005",
      "severity": "critical",
      "type": "RAM High",
      "message": "Memory usage 92%",
      "timestamp": 1735549740000,
      "status": "open"
    },
    ...
  ],
  "lastUpdate": "2025-12-30T08:51:09.123Z"
}
```

**Severity Levels:**

- `critical` - Usage ≥ 90%
- `major` - Usage 80-89%
- `minor` - Offline servers

---

## Data Types & Formats

### Status Values

```
"online"   - Server is responding
"offline"  - Server not responding for >15 minutes
```

### Health Values

```
"good"     - Average usage <75%
"warning"  - Average usage 75-89%
"critical" - Average usage ≥90%
```

### Organization Status

```
"good"     - Availability ≥80%
"warning"  - Availability 50-79%
"critical" - Availability <50%
```

### Time Format

All timestamps are ISO 8601 format:

```
2025-12-30T08:51:09.123Z
```

---

## Error Responses

### 404 - Not Found

```json
{
  "error": "Organization not found"
}
```

### 503 - Service Unavailable

```json
{
  "success": false,
  "error": "Data not yet available"
}
```

### 500 - Server Error

```json
{
  "success": false,
  "error": "Error message here"
}
```

---

## Caching

The backend uses a 30-second cache refresh cycle:

- **Cached Endpoints** (updated every 30 seconds):

  - `/api/mce/summary`
  - `/api/mce/hosts`
  - `/api/mce/os-distribution`
  - `/api/mce/labs`
  - `/api/mce/alarms/recent`
  - `/api/organizations`

- **Real-Time Endpoints** (queried on request):
  - `/api/:org/summary`
  - `/api/:org/hosts`
  - `/api/:org/labs`
  - `/api/:org/alarms/recent`
  - `/api/:org/host/:hostname`
  - `/api/:org/host/:hostname/metrics`
  - `/api/health`

---

## Example Usage (JavaScript/Fetch)

### Get Organization Summary

```javascript
const org = "MCE";
const response = await fetch(`/api/${org}/summary`);
const data = await response.json();
console.log(`Availability: ${data.data.availability}%`);
```

### Get Host Metrics

```javascript
const org = "MCE";
const hostname = "SERVER-001";
const timeRange = "24h";

const response = await fetch(
  `/api/${org}/host/${hostname}/metrics?timeRange=${timeRange}`
);
const data = await response.json();

// Use for charting
console.log("CPU Data Points:", data.data.cpu.length);
console.log("Latest CPU:", data.data.cpu[data.data.cpu.length - 1].value);
```

### List All Organizations

```javascript
const response = await fetch("/api/organizations");
const data = await response.json();

data.organizations.forEach((org) => {
  console.log(`${org.organization}: ${org.availability}% available`);
});
```

---

## Rate Limiting

No rate limiting is currently implemented. For production use, consider adding:

- Per-IP limits
- Per-endpoint limits
- Burst allowances

---

## Version History

| Version | Date       | Changes                                       |
| ------- | ---------- | --------------------------------------------- |
| 2.0     | 2025-12-30 | Added host metrics endpoint, time-series data |
| 1.5     | 2025-12-29 | Added organization endpoints                  |
| 1.0     | 2025-12-15 | Initial release                               |

---

**Last Updated**: December 30, 2025
