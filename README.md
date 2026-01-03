# NOC Dashboard - Full Stack Application

A professional Network Operations Center (NOC) dashboard built with React frontend, Node.js/Express backend, and InfluxDB v1 for real-time infrastructure monitoring and analytics.

## 🎯 Features

### Backend

- ✅ Express.js REST API with ES6 modules
- ✅ InfluxDB v1 integration with optimized queries
- ✅ Multi-organization support (MCE, KOTAK, REDINGTON, AHS, AUTOINTELLI, KOTAKASSET)
- ✅ Real-time data caching with 30-second refresh
- ✅ Comprehensive monitoring endpoints

### Frontend

- ✅ Modern React dashboard with Hooks
- ✅ Dark theme optimized for NOC environments
- ✅ Real-time data visualization
- ✅ Multi-organization support
- ✅ Auto-refresh every 30 seconds
- ✅ Responsive design

## 📁 Project Structure

```
my asset dashboard/
├── backend/
│   ├── services/
│   │   └── influxdb.js      # InfluxDB v1 client config
│   ├── .env                 # Environment variables
│   ├── package.json
│   ├── server.js            # Main Express app
│   └── README.md
│
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Dashboard.js
    │   │   └── OrganizationsView.js
    │   ├── components/
    │   │   ├── SummaryCards.js
    │   │   ├── HostsTable.js
    │   │   ├── AlarmsList.js
    │   │   ├── OSDistribution.js
    │   │   ├── LabsFilter.js
    │   │   └── HealthStatus.js
    │   ├── styles/
    │   │   ├── Dashboard.css
    │   │   ├── OrganizationsView.css
    │   │   ├── SummaryCards.css
    │   │   ├── HostsTable.css
    │   │   ├── AlarmsList.css
    │   │   ├── OSDistribution.css
    │   │   └── LabsFilter.css
    │   ├── App.js
    │   └── index.js
    ├── public/index.html
    ├── package.json
    └── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js v14+ and npm
- InfluxDB v1 running at `195.201.164.158:9086`

### Backend Setup

1. Navigate to backend:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Environment is pre-configured in `.env`

4. Start the backend:

```bash
npm start
```

Expected output:

```
✅ InfluxDB Connected - Database: end_user_monitoring
🚀 NOC Dashboard API Server Running at http://localhost:5000
📊 Live data refresh enabled - Updates every 30 seconds
```

### Frontend Setup

In a new terminal:

1. Navigate to frontend:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm start
```

Dashboard opens at `http://localhost:3000`

## 📡 API Endpoints

### Health & Organizations

- `GET /api/health` - InfluxDB connection status
- `GET /api/organizations` - All organizations overview

### MCE Organization (Pre-cached)

- `GET /api/mce/summary` - Summary statistics
- `GET /api/mce/hosts` - All hosts with metrics
- `GET /api/mce/labs` - Available labs/departments
- `GET /api/mce/alarms/recent` - Recent alarms
- `GET /api/mce/os-distribution` - OS distribution

### Multi-Organization (Dynamic)

- `GET /api/:org/summary` - Organization-specific summary
- `GET /api/:org/hosts` - Organization hosts (query: ?lab=Lab1)
- `GET /api/:org/labs` - Organization available labs
- `GET /api/:org/alarms/recent` - Organization alarms

## 🎨 Dashboard Components

### Summary Cards

- Total Systems
- Online/Offline count
- Average CPU/Memory usage
- Active alarms breakdown (Critical/Major/Minor)

### Hosts Table

- Sortable/filterable table with:
  - Hostname, Lab, Status
  - CPU%, Memory%, Disk% with visual bars
  - Health status
  - Uptime
- Search functionality

### Alarms List

- Real-time alerts with severity levels
- System name, alarm type, message
- Timestamp for each alert

### OS Distribution

- Breakdown of Operating Systems
- Count and percentage of each OS

### Organizations View

- Grid view of all organizations
- Status indicators
- System counts and availability

## 🔄 Data Flow

1. **Backend Startup**: Connects to InfluxDB, initializes cache
2. **Cache Refresh** (30s interval):
   - Queries InfluxDB for latest metrics
   - Aggregates CPU, Memory, Disk, System data
   - Calculates health status and alarms
3. **Frontend**:
   - Fetches data via REST API
   - Auto-refreshes every 30 seconds
   - Applies client-side filtering

## ⚙️ Configuration

### Environment Variables

In `backend/.env`:

```env
INFLUX_HOST=195.201.164.158
INFLUX_PORT=9086
INFLUX_DB=end_user_monitoring
INFLUX_USER=
INFLUX_PASS=
PORT=5000
NODE_ENV=development
```

### InfluxDB Schema

Expected measurements:

- `cpu` - CPU usage (customer_name, host tags)
- `mem` - Memory metrics
- `disk` - Disk usage (with path='/' tag)
- `system` - System heartbeat (includes department, floor tags)
- `os_info` - OS information

### Organizations

Supported organizations:

- MCE (pre-cached)
- KOTAK
- REDINGTON
- AHS
- AUTOINTELLI
- KOTAKASSET

## 🔐 Security Notes

- InfluxDB credentials in environment variables
- No authentication currently implemented
- Consider adding JWT, rate limiting, input validation

## 🐛 Troubleshooting

### InfluxDB Connection Failed

- Verify InfluxDB is running on 195.201.164.158:9086
- Check firewall/network connectivity
- Ensure `end_user_monitoring` database exists

### No Data Displayed

- Wait 30 seconds for initial cache refresh
- Verify InfluxDB contains data for the organization
- Check that customer_name tags match the organization pattern

### Frontend Can't Reach Backend

- Ensure backend is running on port 5000
- Check browser console for CORS errors
- Verify localhost connectivity

### Port Already in Use

```bash
# Backend on different port
PORT=5001 npm start

# Frontend on different port
PORT=3001 npm start
```

## 📊 Performance

- **Data Refresh**: 30-second intervals
- **Caching**: In-memory cache with background updates
- **Query Optimization**: Uses LAST() aggregation
- **Online Detection**: 15-minute heartbeat window
- **Auto-refresh**: Frontend updates every 30 seconds

## 📝 Backend Notes

- Uses ES6 modules
- Async/await for database queries
- Error handling on each endpoint
- Real-time data aggregation

## 📝 Frontend Notes

- React Hooks for state management
- Axios for HTTP requests
- CSS Grid/Flexbox responsive layout
- Auto-refresh using setInterval

## 🎓 Learning Resources

- [InfluxDB v1 Docs](https://docs.influxdata.com/influxdb/v1.x/)
- [InfluxQL Reference](https://docs.influxdata.com/influxdb/v1.x/query_language/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)

## 📖 Additional Docs

- `backend/README.md` - Backend-specific details
- `frontend/README.md` - Frontend-specific details

---

**Last Updated**: December 30, 2025
**Version**: 1.0.0
INFLUX_PORT=9086
INFLUX_DB=end_user_monitoring
INFLUX_USER=
INFLUX_PASS=
PORT=5000

````

4. Start the backend server:

```bash
npm start
````

Or with auto-reload:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

In a new terminal, navigate to the frontend directory:

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm start
```

The frontend will open at `http://localhost:3000`

## 📡 API Endpoints

### Health

- `GET /api/health` - Server health status

### Assets Management

- `GET /api/assets` - Get all assets
- `GET /api/assets/:id` - Get asset by ID
- `POST /api/assets` - Create new asset
- `PUT /api/assets/:id` - Update asset
- `DELETE /api/assets/:id` - Delete asset

### Metrics (InfluxDB)

- `GET /api/metrics` - Get metrics from InfluxDB
- `POST /api/metrics/write` - Write new metric to InfluxDB

## 🎨 Features

### Frontend

- ✅ Dashboard with tab navigation
- ✅ Asset management (CRUD operations)
- ✅ Metrics dashboard for InfluxDB v1
- ✅ Real-time server health status
- ✅ Responsive design with modern UI
- ✅ Error handling and loading states

### Backend

- ✅ RESTful API with Express.js
- ✅ InfluxDB v1 integration
- ✅ CORS enabled for frontend communication
- ✅ Error handling middleware
- ✅ Environment-based configuration

## 🔧 Configuration

### InfluxDB v1 Connection

Edit `backend/.env`:

```
INFLUX_HOST=195.201.164.158
INFLUX_PORT=9086
INFLUX_DB=end_user_monitoring
INFLUX_USER=your_username (if needed)
INFLUX_PASS=your_password (if needed)
```

### Frontend API Base URL

Edit `frontend/.env`:

```
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

## 📦 Dependencies

### Backend

- `express` - Web framework
- `influxdb` - InfluxDB v1 client
- `cors` - Cross-Origin Resource Sharing
- `body-parser` - Request body parser
- `dotenv` - Environment variables
- `nodemon` - Auto-reload (dev)

### Frontend

- `react` - UI library
- `react-dom` - React DOM renderer
- `axios` - HTTP client
- `react-scripts` - Create React App scripts

## 🐛 Troubleshooting

### Backend won't connect to InfluxDB

- Verify InfluxDB is running at `195.201.164.158:9086`
- Check firewall settings
- Verify credentials in `.env` file

### Frontend can't reach backend

- Ensure backend is running on port 5000
- Check `REACT_APP_API_BASE_URL` in frontend `.env`
- Check browser console for CORS errors

### Port already in use

- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port when starting: `PORT=3001 npm start`

## 📝 Notes

- InfluxDB v1 client is used for compatibility with InfluxDB v1.x
- Frontend uses Create React App for development and building
- The proxy in `frontend/package.json` routes API calls to the backend

## 🔐 Security Notes

- Never commit `.env` files with real credentials
- Use environment variables for sensitive data
- Implement authentication/authorization as needed
- Validate all inputs on both frontend and backend

## 📄 License

This is a sample project for learning purposes.

## 🤝 Support

For issues or questions, check the individual README files in `backend/` and `frontend/` directories.
