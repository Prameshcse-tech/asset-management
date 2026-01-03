# Asset Dashboard - Enhanced with Visualizations & Component Details

## 🎯 New Features Added

### 1. **Interactive Organization Components View**

- Click on any organization card to view all its components
- See real-time metrics for each component (CPU, Memory, Disk)
- Visual health indicators (Good/Warning/Critical)
- Clickable component cards to view detailed metrics

### 2. **Detailed Host Metrics Dashboard**

- When you click on a component, you get a comprehensive analytics page
- View current metrics with visual gauges
- Time-range selector (1h, 6h, 24h, 7d)
- Real-time historical data charts

### 3. **Professional Visualization Charts**

- **CPU Usage Chart**: Line chart showing CPU usage over time
- **Memory Usage Chart**: Memory consumption trends
- **Disk Usage Chart**: Storage utilization patterns
- **Network I/O Chart**: Bandwidth usage (sent/received)
- **Resource Distribution Pie Chart**: Current resource allocation
- **Health Status Gauge**: Visual system health indicator
- **Summary Stats Cards**: Quick metrics overview

### 4. **Enhanced Styling**

- Modern gradient backgrounds and smooth transitions
- Professional color scheme for status indicators
- Hover effects and animations for better UX
- Responsive grid layouts for all screen sizes
- Clean, professional appearance with proper spacing

### 5. **New Backend Endpoints**

#### Host Details

```
GET /api/:org/host/:hostname
```

Returns current metrics for a specific host:

- CPU usage percentage
- Memory usage percentage
- Disk usage percentage
- System uptime
- Health status
- Total memory/disk capacity
- Last seen timestamp

#### Time-Series Metrics

```
GET /api/:org/host/:hostname/metrics?timeRange=24h
```

Returns historical data for charts:

- CPU metrics (1000 data points)
- Memory metrics (1000 data points)
- Disk metrics (1000 data points)
- Network I/O data (sent/received)

Supported time ranges:

- `1h` - Last 1 hour
- `6h` - Last 6 hours
- `24h` - Last 24 hours (default)
- `7d` - Last 7 days

## 🚀 How to Use

### Navigation Flow

1. **Start**: Dashboard Tab (MCE overview or select organization)
2. **Organizations Tab**: View all organizations
3. **Click Organization Card**: See all components/hosts in that organization
4. **Click Component Card**: View detailed metrics and analytics

### Features in Detail Component View

- **Time Range Selector**: Switch between different time periods to analyze trends
- **Summary Stats**: Quick overview of current resource usage
- **Health Gauge**: Visual indicator of system health
- **Charts**: Historical trends for CPU, Memory, Disk, and Network
- **Additional Info**: Memory and disk capacity details

## 📊 Data Sources

All data is pulled from InfluxDB v1 (end_user_monitoring database):

- **cpu** measurement: CPU usage metrics
- **mem** measurement: Memory usage metrics
- **disk** measurement: Disk usage metrics
- **net** measurement: Network I/O metrics
- **system** measurement: System heartbeat and metadata

## 🎨 Colors & Status Indicators

### Health Status Colors

- **Good** (Green #51cf66): System healthy, <75% usage
- **Warning** (Orange #FF986A): Elevated usage, 75-90%
- **Critical** (Red #ff6b6b): High usage, >90%

### Organization Status Colors

- **Good** (Green): >80% availability
- **Warning** (Orange): 50-80% availability
- **Critical** (Red): <50% availability

## 💾 Frontend Dependencies Added

```json
{
  "recharts": "^2.10.3", // Charting library
  "react-router-dom": "^6.20.0" // Not yet used, added for future expansion
}
```

## 🔄 Cache Refresh

Backend automatically updates data every 30 seconds:

- Frontend requests are served from cache
- Real-time data updates with 30-second intervals
- No database strain from frequent queries

## 📱 Responsive Design

- **Desktop**: Full multi-column grid layouts
- **Tablet**: Adjusted grid with 2 columns
- **Mobile**: Responsive single-column layouts
- All charts scale responsively

## 🔮 Future Enhancement Ideas

1. **Custom Dashboards**: Users create their own dashboard layouts
2. **Export Reports**: PDF/CSV export of metrics
3. **Alert Rules**: Create custom alerts for threshold violations
4. **Capacity Planning**: Historical data analysis and trend forecasting
5. **Multi-Select**: Compare metrics across multiple hosts
6. **Advanced Filtering**: Filter by location, department, lab, status
7. **Top Users**: Show hosts consuming most resources
8. **Service Dependencies**: Visualize component relationships

## 🐛 Troubleshooting

### Charts Not Showing

- Ensure backend is running on port 5000
- Check InfluxDB connection status in header
- Verify organization name matches database customer_name

### Metrics Not Updating

- Check that data cache refresh is working (30-second intervals)
- Verify InfluxDB has data for the selected time range
- Check browser console for API errors

### Slow Performance

- Reduce time range (1h instead of 7d)
- Clear browser cache
- Check network tab for slow API calls

## 📝 Notes

- All timestamps are converted to local timezone
- Network metrics are in bytes (displayed as MB in tooltips)
- Charts display up to 1000 data points for performance
- Offline hosts are marked with red status indicator

---

**Last Updated**: December 30, 2025  
**Version**: 2.0 - Enhanced with Visualizations
