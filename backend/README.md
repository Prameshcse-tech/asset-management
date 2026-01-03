# Asset Dashboard Backend

Node.js and Express backend for the Asset Dashboard with InfluxDB v1 integration.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables in `.env` file:

```
INFLUX_HOST=195.201.164.158
INFLUX_PORT=9086
INFLUX_DB=end_user_monitoring
INFLUX_USER=
INFLUX_PASS=
PORT=5000
```

3. Start the server:

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

## API Endpoints

- `GET /api/health` - Check server health
- `GET /api/metrics` - Get metrics from InfluxDB
- `POST /api/metrics/write` - Write new metric to InfluxDB
- `GET /api/assets` - Get all assets
- `GET /api/assets/:id` - Get asset by ID
- `POST /api/assets` - Create new asset
- `PUT /api/assets/:id` - Update asset
- `DELETE /api/assets/:id` - Delete asset

## Server Configuration

- **Port**: 5000 (configurable via PORT env variable)
- **Database**: InfluxDB v1
