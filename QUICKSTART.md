# 🚀 Quick Start Guide - NOC Dashboard

## One-Command Setup

### Terminal 1 - Backend

```bash
cd backend && npm install && npm start
```

### Terminal 2 - Frontend

```bash
cd frontend && npm install && npm start
```

That's it! The dashboard will open at **http://localhost:3000**

---

## What You'll See

### Dashboard Page (Default)

- **Summary Cards**: Total systems, online/offline, CPU/Memory averages, alarms
- **Hosts Table**: Real-time list of all systems with metrics
  - Sort by any column
  - Search hosts by name or lab
  - Color-coded status (online/offline)
  - Visual CPU/Memory/Disk bars
- **Alarms Section**: Recent CPU and Memory alerts
- **OS Distribution**: Chart showing Linux/Windows/Unix breakdown
- **Lab Filter**: Switch between labs/departments

### Organizations Page

- Overview of all 6 organizations
- System counts and availability percentage
- Status indicators (Good/Warning/Critical)
- Last heartbeat timestamp

---

## 🎮 How to Use

1. **Select Organization** (top right dropdown)

   - MCE (default, pre-cached)
   - KOTAK, REDINGTON, AHS, AUTOINTELLI, KOTAKASSET

2. **Filter by Lab** (if available)

   - Dropdown to see systems in specific departments
   - "All Labs" shows everything

3. **Search Hosts**

   - Type hostname or lab name to filter
   - Results update instantly

4. **Sort Table**

   - Click column headers to sort
   - Click again to reverse order

5. **Monitor Alarms**
   - 🔴 Critical (CPU/Memory > 90%)
   - 🟠 Major (CPU/Memory 75-90%)
   - 🟡 Minor (Offline systems)

---

## 📊 What's Being Monitored

### Per System

- **CPU Usage** - Percentage of CPU in use
- **Memory Usage** - RAM consumption percentage
- **Disk Usage** - Storage space used
- **Status** - Online (last 15 min heartbeat) or Offline
- **Health** - Good/Warning/Critical based on metrics
- **Uptime** - System uptime in days and hours

### Organization Level

- **Total Systems** - Count of all systems
- **Online/Offline** - Availability status
- **Availability %** - Percentage of online systems
- **Avg CPU/Memory** - Organization average usage
- **Alarms** - Count by severity

---

## ✅ Backend Connected

The backend automatically:

- ✅ Connects to InfluxDB v1 (195.201.164.158:9086)
- ✅ Loads all 6 organizations
- ✅ Updates data every 30 seconds
- ✅ Calculates health status
- ✅ Detects alarms
- ✅ Shows availability metrics

---

## 🔄 Data Refresh

- **Backend**: Updates cache every 30 seconds
- **Frontend**: Auto-refreshes every 30 seconds
- **Manual**: Header shows "Last updated" timestamp

---

## 🐛 Troubleshooting

### Backend won't start?

```
Error: InfluxDB Connection Failed
→ Verify InfluxDB is accessible at 195.201.164.158:9086
→ The server will auto-retry every 5 seconds
```

### Frontend shows no data?

```
→ Wait 30 seconds for first cache refresh
→ Check browser console for errors
→ Verify backend is running on localhost:5000
```

### "Data not yet available" message?

```
→ Wait for initial cache refresh
→ Check InfluxDB contains data for selected org
```

---

## 📈 Performance Tips

- Data caching is efficient (30-second updates)
- Large host counts (100+) are handled well
- Sorting/filtering is done client-side
- Alarms limited to last 6 hours for performance

---

## 🔐 Current Setup

- ✅ InfluxDB credentials in `.env`
- ⚠️ No authentication on API (add if needed)
- ⚠️ No CORS restrictions (add if deploying)
- ⚠️ No rate limiting (add for production)

---

## 📞 Need Help?

1. Check terminal output for error messages
2. Look at the Full README.md for detailed docs
3. Check individual backend/README.md and frontend/README.md

---

**Ready to monitor? Start both servers and open http://localhost:3000!** 🎯
