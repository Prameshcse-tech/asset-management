# 🚀 Quick Start - New Dashboard Features

## Getting Started

### Prerequisites

- Backend running on `http://localhost:5000`
- Frontend running on `http://localhost:3000`
- InfluxDB connected with end_user_monitoring database

### Starting Both Servers

**Terminal 1 - Backend:**

```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm start
```

## Feature Walkthrough

### 1️⃣ Organizations View

Click on the **🏢 Organizations** tab to see all organizations:

```
┌─────────────────┬─────────────────┐
│  MCE            │  AUTOINTELLI    │
│  ✅ GOOD        │  ⚠️ WARNING     │
│  Total: 45      │  Total: 32      │
│  Online: 42     │  Online: 24     │
└─────────────────┴─────────────────┘
```

**Click any organization** to drill down into its components.

### 2️⃣ Organization Components

See all servers/components in that organization:

```
┌─────────────────┬─────────────────┐
│ SERVER-001      │ SERVER-002      │
│ ✅ ONLINE       │ ❌ OFFLINE      │
│ CPU: 45%        │ CPU: N/A        │
│ MEM: 62%        │ MEM: N/A        │
│ DISK: 71%       │ DISK: N/A       │
│ Health: GOOD    │ Health: CRITICAL│
└─────────────────┴─────────────────┘
```

**Click any component** to see detailed metrics.

### 3️⃣ Detailed Component Analytics

#### Time Range Selector

Choose what time period to analyze:

```
[1h] [6h] [24h] [7d]
      ↑
   Click to select
```

#### Current Metrics

View real-time stats:

```
CPU Usage:     45%
Memory Usage:  62%
Disk Usage:    71%
Uptime:        15d 3h
```

#### Health Status Gauge

Visual system health:

```
████████░░░ GOOD
```

#### Charts

Four interactive charts showing trends:

- 📈 **CPU Usage** - Red line showing CPU % over time
- 📊 **Memory Usage** - Cyan line showing Memory % over time
- 💾 **Disk Usage** - Yellow line showing Disk % over time
- 🌐 **Network I/O** - Blue (received) + Pink (sent) lines

#### Additional Info

Server details:

```
Total Memory:   16GB
Total Disk:     500GB
Last Seen:      2025-12-30 08:51:09
```

## 🎨 Understanding the UI

### Colors

**Status Badges:**

- 🟢 **GOOD** - Everything normal
- 🟡 **WARNING** - Elevated levels, monitor closely
- 🔴 **CRITICAL** - High usage, take action

**Charts:**

- Red (#ff6b6b) = CPU (hot!)
- Cyan (#4ecdc4) = Memory (cool)
- Yellow (#ffd93d) = Disk (caution)
- Blue/Pink = Network (I/O)

### Hover Effects

- Cards lift up and glow on hover
- Charts show detailed values on mouse over
- All interactive elements change cursor to pointer

## 📊 Reading the Charts

### Line Charts

- **X-axis**: Time (displays hourly timestamps)
- **Y-axis**: Percentage (0-100%) or bytes
- **Red Zone**: >75% = Warning
- **Dark Red**: >90% = Critical

### Pie Chart

Shows current distribution of resources:

- **Size of slice** = percentage of usage
- **Color** = resource type
- **Label** = resource name + percentage

## 🔍 Tips & Tricks

1. **Analyze Trends**: Use 7d to see week-long patterns
2. **Spot Peaks**: Switch to 1h to see hourly variations
3. **Compare Servers**: Use back button to compare multiple servers
4. **Monitor Health**: Check the health gauge for quick status
5. **Check Capacity**: View total memory/disk to plan upgrades

## ❌ Offline Servers

When a server goes offline:

- Status badge shows "OFFLINE" in red
- All metrics show "N/A" or last known values
- Chart lines become flat
- Lab info still displays for reference

## 🔄 Data Refresh

- Backend updates data every **30 seconds**
- Frontend automatically shows latest data
- No manual refresh needed
- Charts update in real-time

## 📱 Mobile/Tablet

- Responsive grid adjusts automatically
- Portrait mode: single column
- Landscape mode: multi-column
- All features work on mobile

## 🆘 Having Issues?

### Charts not showing?

1. Check backend is running (`npm start` in backend folder)
2. Verify InfluxDB connection in header
3. Check browser console (F12) for errors

### No data for a host?

1. Ensure server exists in InfluxDB
2. Try a longer time range (1h → 7d)
3. Check if server is online in the list

### Slow loading?

1. Use shorter time ranges (1h instead of 7d)
2. Hard refresh browser (Ctrl+Shift+R / Cmd+Shift+R)
3. Check network tab for slow API calls

## 🎯 Next Steps

1. **Explore Organizations** - See all your infrastructure
2. **Drill Into Components** - Click on any server
3. **Analyze Trends** - Use different time ranges
4. **Monitor Health** - Check health gauges regularly
5. **Plan Capacity** - Use historical data for upgrades

---

**Enjoy your enhanced dashboard! 🎉**

For detailed feature documentation, see [FEATURES.md](./FEATURES.md)
