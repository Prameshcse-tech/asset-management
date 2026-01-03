# Asset Dashboard Frontend

React frontend for the Asset Dashboard application.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm start
```

The app will run on `http://localhost:3000` and will automatically proxy API requests to the backend at `http://localhost:5000`.

## Features

- **Assets Management**: View, create, update, and delete assets
- **Metrics Dashboard**: Write and view metrics in InfluxDB v1
- **Server Health Status**: Real-time server status indicator
- **Responsive Design**: Works on desktop and mobile devices

## Configuration

Set up environment variables in `.env`:

```
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

## Pages

- **Assets Tab**: Manage your assets (hardware, software, etc.)
- **Metrics Tab**: Write and view metrics from InfluxDB v1

## Build

Create a production build:

```bash
npm run build
```

The build output will be in the `build/` directory.
