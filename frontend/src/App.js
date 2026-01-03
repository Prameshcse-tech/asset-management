import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import Dashboard from './pages/Dashboard';
import OrganizationsView from './pages/OrganizationsView';
import HostDetailsView from './pages/HostDetailsView';
import HealthStatus from './components/HealthStatus';

function App() {
    const [activeView, setActiveView] = useState('dashboard');
    const [serverHealth, setServerHealth] = useState(null);
    const [selectedOrg, setSelectedOrg] = useState('MCE');
    const [organizations, setOrganizations] = useState([]);
    const [selectedHostData, setSelectedHostData] = useState(null);

    useEffect(() => {
        checkServerHealth();
        fetchOrganizations();
        const interval = setInterval(checkServerHealth, 10000);
        return () => clearInterval(interval);
    }, []);

    const checkServerHealth = async () => {
        try {
            const response = await axios.get('/api/health');
            setServerHealth(response.data.status);
        } catch (error) {
            setServerHealth('InfluxDB Down');
        }
    };

    const fetchOrganizations = async () => {
        try {
            const response = await axios.get('/api/organizations');
            setOrganizations(response.data.organizations || []);
        } catch (error) {
            console.error('Failed to fetch organizations:', error);
        }
    };

    const handleSelectHost = (org, hostname) => {
        setSelectedHostData({ organization: org, hostname });
        setActiveView('host-details');
    };

    const handleBackFromHostDetails = () => {
        setSelectedHostData(null);
        setActiveView('organizations');
    };

    return (
        <div className="App">
            <header className="app-header">
                <div className="header-top">
                    <h1>🚀 NOC Dashboard</h1>
                    <HealthStatus status={serverHealth} />
                </div>
                <p>Network Operations Center - Real-time Monitoring & Analytics</p>
            </header>

            <nav className="nav-main">
                <div className="nav-left">
                    <button
                        className={activeView === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
                        onClick={() => {
                            setActiveView('dashboard');
                            setSelectedHostData(null);
                        }}
                    >
                        📊 Dashboard
                    </button>
                    <button
                        className={activeView === 'organizations' || activeView === 'host-details' ? 'nav-btn active' : 'nav-btn'}
                        onClick={() => {
                            setActiveView('organizations');
                            setSelectedHostData(null);
                        }}
                    >
                        🏢 Organizations
                    </button>
                </div>

                {organizations.length > 0 && activeView === 'dashboard' && (
                    <div className="org-selector">
                        <label>Organization:</label>
                        <select value={selectedOrg} onChange={(e) => setSelectedOrg(e.target.value)}>
                            {organizations.map(org => (
                                <option key={org.organization} value={org.organization}>
                                    {org.organization} ({org.onlineSystems}/{org.totalSystems})
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </nav>

            <div className="content">
                {activeView === 'dashboard' && <Dashboard org={selectedOrg} />}
                {activeView === 'organizations' && !selectedHostData && (
                    <OrganizationsView
                        organizations={organizations}
                        onSelectHost={handleSelectHost}
                    />
                )}
                {activeView === 'host-details' && selectedHostData && (
                    <HostDetailsView
                        organization={selectedHostData.organization}
                        hostname={selectedHostData.hostname}
                        onBack={handleBackFromHostDetails}
                    />
                )}
            </div>
        </div>
    );
}

export default App;
