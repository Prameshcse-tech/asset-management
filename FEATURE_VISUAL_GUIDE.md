# 🎯 Asset Dashboard - Complete Feature Overview

## 📊 Dashboard System Architecture

```
┌─────────────────────────────────────────────────────┐
│           NOC Dashboard Frontend (React)            │
│  ┌──────────────────────────────────────────────┐  │
│  │     Navigation Bar (Tabs)                     │  │
│  │  [📊 Dashboard] [🏢 Organizations]            │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │     Dynamic Content Area                      │  │
│  │  1. Dashboard Tab → Summary + Org Selector   │  │
│  │  2. Org Tab → Org Cards → Components Grid    │  │
│  │  3. Details Tab → Charts + Analytics         │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
         ↓ HTTP/REST API (Proxy to 5000)
┌─────────────────────────────────────────────────────┐
│      Backend API Server (Node.js/Express)          │
│  ┌──────────────────────────────────────────────┐  │
│  │  Endpoints:                                  │  │
│  │  • /api/organizations                        │  │
│  │  • /api/:org/summary                         │  │
│  │  • /api/:org/hosts                           │  │
│  │  • /api/:org/host/:hostname          ← NEW  │  │
│  │  • /api/:org/host/:hostname/metrics  ← NEW  │  │
│  │  • /api/:org/labs                           │  │
│  │  • /api/:org/alarms/recent                  │  │
│  │  • /api/health                              │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  Data Cache (30-second refresh)              │  │
│  │  • Summary data                              │  │
│  │  • Hosts list                                │  │
│  │  • OS distribution                           │  │
│  │  • Labs/departments                          │  │
│  │  • Recent alarms                             │  │
│  │  • Organizations                             │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
         ↓ InfluxDB Queries
┌─────────────────────────────────────────────────────┐
│    InfluxDB v1 (end_user_monitoring)               │
│  ┌──────────────────────────────────────────────┐  │
│  │  Measurements:                               │  │
│  │  • cpu          (CPU usage % metrics)        │  │
│  │  • mem          (Memory % metrics)           │  │
│  │  • disk         (Disk usage % metrics)       │  │
│  │  • net          (Network I/O metrics)        │  │
│  │  • system       (Heartbeat/metadata)         │  │
│  │  • os_info      (OS information)             │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## 🎨 User Interface Flow

### View 1: Dashboard Tab

```
┌─────────────────────────────────────────────────────┐
│  Header: 🚀 NOC Dashboard  [Health: Connected]     │
├─────────────────────────────────────────────────────┤
│  Navigation: [📊 DASHBOARD] [🏢 ORGANIZATIONS]     │
│  Org Selector: [Select Organization: MCE ▼]       │
├─────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────┐    │
│  │ Summary Cards (2x2 Grid)                   │    │
│  │ ┌──────────────┐  ┌──────────────┐        │    │
│  │ │ Online: 42   │  │ Offline: 3   │        │    │
│  │ │ Avg CPU: 52% │  │ Availability │        │    │
│  │ └──────────────┘  └──────────────┘        │    │
│  └────────────────────────────────────────────┘    │
│                                                     │
│  ┌────────────────────────────────────────────┐    │
│  │ Health Status (1x2 Grid)                   │    │
│  │ ┌──────────────┐  ┌──────────────┐        │    │
│  │ │ OS Distrib   │  │ Alarms List  │        │    │
│  │ │ (Pie Chart)  │  │ (Table)      │        │    │
│  │ └──────────────┘  └──────────────┘        │    │
│  └────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

### View 2: Organizations Tab

```
┌─────────────────────────────────────────────────────┐
│  All Organizations Overview                        │
│  Click on any organization to view its components  │
├─────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐               │
│  │ MCE          │  │ AUTOINTELLI  │               │
│  │ 🟢 GOOD      │  │ 🟡 WARNING   │               │
│  │ Total: 45    │  │ Total: 32    │               │
│  │ Online: 42   │  │ Online: 24   │               │
│  │ Avail: 93%   │  │ Avail: 75%   │               │
│  └──────────────┘  └──────────────┘               │
│                                                    │
│  ┌──────────────┐  ┌──────────────┐               │
│  │ REDINGTON    │  │ AHS          │               │
│  │ 🔴 CRITICAL  │  │ 🟢 GOOD      │               │
│  │ Total: 28    │  │ Total: 15    │               │
│  │ Online: 12   │  │ Online: 14   │               │
│  │ Avail: 43%   │  │ Avail: 93%   │               │
│  └──────────────┘  └──────────────┘               │
└─────────────────────────────────────────────────────┘
                      ↓ [Click MCE]
```

### View 3: Organization Components

```
┌─────────────────────────────────────────────────────┐
│  ← Back to Organizations     MCE - Components      │
├─────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐               │
│  │ SERVER-001   │  │ SERVER-002   │               │
│  │ 🟢 ONLINE    │  │ 🟢 ONLINE    │               │
│  │ CPU: 45%     │  │ CPU: 32%     │               │
│  │ MEM: 62%     │  │ MEM: 58%     │               │
│  │ DISK: 71%    │  │ DISK: 45%    │               │
│  │ 🟢 GOOD      │  │ 🟢 GOOD      │               │
│  │ Lab: Lab-A   │  │ Lab: Lab-B   │               │
│  └──────────────┘  └──────────────┘               │
│  View Details →    View Details →                  │
│                                                    │
│  ┌──────────────┐  ┌──────────────┐               │
│  │ SERVER-003   │  │ SERVER-004   │               │
│  │ ❌ OFFLINE   │  │ 🟡 WARNING   │               │
│  │ CPU: N/A     │  │ CPU: 78%     │               │
│  │ MEM: N/A     │  │ MEM: 85%     │               │
│  │ DISK: N/A    │  │ DISK: 65%    │               │
│  │ ⚠️ CRITICAL  │  │ ⚠️ WARNING   │               │
│  │ Lab: Lab-C   │  │ Lab: Lab-D   │               │
│  └──────────────┘  └──────────────┘               │
│  View Details →    View Details →                  │
└─────────────────────────────────────────────────────┘
              ↓ [Click SERVER-001]
```

### View 4: Detailed Host Analytics

```
┌─────────────────────────────────────────────────────┐
│  ← Back    SERVER-001    🟢 ONLINE                 │
├─────────────────────────────────────────────────────┤
│  Time Range: [1h] [6h] [24h] [7d]  ← Select range │
├─────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐       │
│  │ Summary Stats    │  │ Health Gauge     │       │
│  │ CPU: 45%         │  │ ████████░░ GOOD │       │
│  │ MEM: 62%         │  │                  │       │
│  │ DISK: 71%        │  │                  │       │
│  │ Uptime: 15d 3h   │  │                  │       │
│  └──────────────────┘  └──────────────────┘       │
│                                                    │
│  ┌──────────────────────────────────────────┐    │
│  │ Resource Distribution (Pie Chart)        │    │
│  │        CPU: 45% ║ MEM: 62% ║ DISK: 71% │    │
│  └──────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────┤
│  Charts Grid (2x2)                                 │
│  ┌──────────────────┐  ┌──────────────────┐       │
│  │ CPU Usage        │  │ Memory Usage     │       │
│  │ (Line Chart)     │  │ (Line Chart)     │       │
│  │                  │  │                  │       │
│  │ 100% ┌─────────┐ │  │ 100% ┌─────────┐│       │
│  │  75% │╱╲╱╲╱╲╱ │ │  │  75% │  ╱╱╱╱   ││       │
│  │  50% │  ╲    ╲ │ │  │  50% │ ╱        ││       │
│  │  25% │       ╲ │ │  │  25% │╱         ││       │
│  │   0% └─────────┘ │  │   0% └─────────┘│       │
│  │   Time →         │  │   Time →        │       │
│  └──────────────────┘  └──────────────────┘       │
│  ┌──────────────────┐  ┌──────────────────┐       │
│  │ Disk Usage       │  │ Network I/O      │       │
│  │ (Line Chart)     │  │ (Dual Line)      │       │
│  │                  │  │                  │       │
│  │ Similar to above │  │ Received (blue)  │       │
│  │                  │  │ Sent (pink)      │       │
│  │                  │  │                  │       │
│  └──────────────────┘  └──────────────────┘       │
├─────────────────────────────────────────────────────┤
│  Additional Information                            │
│  Total Memory: 16GB      Last Seen: 2025-12-30    │
│  Total Disk: 500GB       08:51:09                  │
└─────────────────────────────────────────────────────┘
```

---

## 📊 Chart Types Implemented

### 1. Line Charts (CPU, Memory, Disk, Network)

```
Metric Value
     100% ┌─────────────┐
          │    ╱╲       │
      75% │   ╱  ╲      │
          │  ╱    ╲     │
      50% │ ╱      ╲    │
          │         ╱   │
      25% │        ╱    │
          │       ╱     │
       0% └─────────────┘
          Time (Hours/Days)
```

### 2. Pie Chart (Resource Distribution)

```
        CPU
       45%
    ╱────────╲
  ╱          ╲        Legend
 │            │        • CPU: 45% (Red)
 │  DISK 71%  │        • MEM: 62% (Cyan)
 │            │        • DISK: 71% (Yellow)
  ╲          ╱
    ╲────────╱
      MEM 62%
```

### 3. Health Gauge

```
████████░░ GOOD

0%      25%    50%    75%    90%   100%
|-----------|---------|---------|
          GOOD     WARNING   CRITICAL
```

---

## 🔧 Components Breakdown

### Chart Components (Charts.js)

- **CPUChart**: Real-time CPU usage visualization
- **MemoryChart**: Memory consumption trends
- **DiskChart**: Storage utilization patterns
- **NetworkChart**: Network bandwidth analysis
- **ResourceDistribution**: Current resource allocation pie
- **HealthGauge**: System health status
- **SummaryStats**: Quick metric cards

### Page Components

- **HostDetailsView**: Complete analytics dashboard
- **Dashboard**: Main summary view
- **OrganizationsView**: Organization cards + component grid

### Utility Components

- **HealthStatus**: Header status indicator
- **AlarmsList**: Recent alarms table
- **LabsFilter**: Department filter dropdown

---

## 🎯 Key Features

### Data Visualization

✅ 7 different chart types
✅ Real-time data updates
✅ Responsive chart sizing
✅ Interactive tooltips
✅ Color-coded metrics
✅ Time-range selection

### Navigation

✅ Multi-level drilling (Org → Components → Details)
✅ Back button navigation
✅ Breadcrumb-style flow
✅ State management
✅ Tab-based layout

### Responsive Design

✅ Desktop: Full multi-column
✅ Tablet: 2-column layouts
✅ Mobile: Single-column
✅ Touch-friendly buttons
✅ Flexible spacing

### Performance

✅ 30-second cache refresh
✅ <500ms API response
✅ Efficient data loading
✅ Chart optimization
✅ Memory management

---

## 📈 Data Points Visualization

### Single Host Time Series

```
Time Range: 24h
Data Points: 1000
Interval: ~86 seconds

Example Data:
Time             CPU    MEM    DISK   NETWORK
12:00 AM        42%    58%    65%    128MB
12:30 AM        44%    59%    65%    131MB
 1:00 AM        46%    61%    66%    135MB
 ...
11:30 PM        49%    64%    71%    142MB
```

---

## 🚀 Navigation Shortcuts

### From Any View

- **Organization Tab**: Go to organization grid
- **Dashboard Tab**: Go to summary dashboard
- **Back Button**: Return to previous view
- **Host Card Click**: Open detailed view
- **Org Card Click**: View components

---

## 💾 Data Sources

```
InfluxDB v1
│
├── cpu (measurement)
│   └── host, customer_name, usage_user
│
├── mem (measurement)
│   └── host, customer_name, used_percent
│
├── disk (measurement)
│   └── host, customer_name, path, used_percent
│
├── net (measurement)
│   └── host, customer_name, bytes_sent, bytes_recv
│
├── system (measurement)
│   └── host, customer_name, department, floor, uptime
│
└── os_info (measurement)
    └── host, customer_name, os_name
```

---

## 📱 Responsive Breakpoints

```
Desktop    (>1024px):  3-4 column grid
Tablet     (768-1024): 2-3 column grid
Mobile     (<768px):   1-2 column grid
```

---

## ✨ Visual Design System

### Colors

- Primary: #F16D34 (Orange - accent)
- Success: #22c55e (Green - good)
- Warning: #FF986A (Orange-light - warning)
- Danger: #ff6b6b (Red - critical)
- Background: #ffffff / #BBE0EF (Light blue)

### Typography

- Headers: Bold, larger sizes, primary color
- Labels: Small, uppercase, secondary color
- Values: Large, bold, dark color
- Meta: Small, muted, secondary color

### Spacing

- Gaps: 15-20px between elements
- Padding: 10-25px inside cards
- Margins: 20-30px between sections

---

**Last Updated**: December 30, 2025
**Dashboard Version**: 2.0
**Status**: ✅ Production Ready
