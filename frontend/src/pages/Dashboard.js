import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import '../styles/Dashboard.css';
import SummaryCards from '../components/SummaryCards';
import HostsTable from '../components/HostsTable';
import HostDetails from '../components/HostDetails';
import OSDistribution from '../components/OSDistribution';
import LabsFilter from '../components/LabsFilter';
import { HostsHeatmap } from '../components/HostsHeatmap';
import { LabsResourceComparison } from '../components/LabsResourceComparison';
import { ScatterPlotAnalysis } from '../components/ScatterPlotAnalysis';
import { BoxPlotChart } from '../components/BoxPlotChart';
import { HostHealthTrends } from '../components/HostHealthTrends';
import { MetricsCorrelation } from '../components/MetricsCorrelation';
import { PerformanceBenchmark } from '../components/PerformanceBenchmark';
import { CapacityForecast } from '../components/CapacityForecast';
import { AnomalyDetection } from '../components/AnomalyDetection';
import { HealthScoreTimeline } from '../components/HealthScoreTimeline';
import { ResourceAllocation } from '../components/ResourceAllocation';
import { HostComparison } from '../components/HostComparison';
import { HealthMatrix } from '../components/HealthMatrix';
import {
    CPUUsageByOrg,
    MemoryUsageByOrg,
} from '../components/OrganizationMetricsPie';

function Dashboard({ org }) {
    const [summary, setSummary] = useState(null);
    const [hosts, setHosts] = useState(null);
    const [selectedHost, setSelectedHost] = useState(null);
    const [osDistribution, setOsDistribution] = useState(null);
    const [orgMetrics, setOrgMetrics] = useState(null);
    const [labs, setLabs] = useState([]);
    const [selectedLab, setSelectedLab] = useState('All Labs');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(null);

    const fetchAllData = useCallback(async () => {
        try {
            setLoading(true);
            const [summaryRes, hostsRes, osRes, labsRes, orgMetricsRes] = await Promise.all([
                axios.get(`/api/${org}/summary`),
                axios.get(`/api/${org}/hosts`),
                axios.get(`/api/${org}/os-distribution`),
                axios.get(`/api/${org}/labs`),
                axios.get(`/api/organizations/metrics/aggregate`),
            ]);

            setSummary(summaryRes.data.data);
            setHosts(hostsRes.data.data);
            setOsDistribution(osRes.data.data);
            setLabs(labsRes.data.data || []);
            setOrgMetrics(orgMetricsRes.data.data || []);
            setLastUpdate(new Date());
            setError(null);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch data');
        } finally {
            setLoading(false);
        }
    }, [org]);

    const fetchHosts = useCallback(async () => {
        try {
            const res = await axios.get(`/api/${org}/hosts`, {
                params: { lab: selectedLab }
            });
            setHosts(res.data.data);
        } catch (err) {
            console.error('Failed to fetch hosts:', err);
        }
    }, [org, selectedLab]);

    useEffect(() => {
        fetchAllData();
        const interval = setInterval(fetchAllData, 30000);
        return () => clearInterval(interval);
    }, [fetchAllData]);

    useEffect(() => {
        if (selectedLab !== 'All Labs') {
            fetchHosts();
        }
    }, [fetchHosts, selectedLab]);

    if (loading && !summary) {
        return <div className="loading">Loading dashboard data...</div>;
    }

    if (error) {
        return <div className="error">Error: {error}</div>;
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h2>Organization: {org}</h2>
                <span className="last-update">Last updated: {lastUpdate?.toLocaleTimeString()}</span>
            </div>

            {summary && <SummaryCards summary={summary} />}

            <div className="dashboard-grid">
                <div className="section section-hosts">
                    <h3>🖥️ Hosts Status</h3>
                    <LabsFilter
                        labs={labs}
                        selected={selectedLab}
                        onChange={setSelectedLab}
                    />
                    {hosts && <HostsTable hosts={hosts} onHostClick={setSelectedHost} />}
                </div>

                {osDistribution && osDistribution.length > 0 && (
                    <div className="section section-os">
                        <h3>🖧 OS Distribution</h3>
                        <OSDistribution data={osDistribution} />
                    </div>
                )}
            </div>

            {/* Tier 1: Heatmap and Lab Comparison */}

            {hosts && hosts.length > 0 && <LabsResourceComparison orgMetrics={orgMetrics} hosts={hosts} />}

            {/* Organization Metrics */}
            {orgMetrics && orgMetrics.length > 0 && (
                <div className="org-metrics-grid">
                    <CPUUsageByOrg data={orgMetrics} />
                    <MemoryUsageByOrg data={orgMetrics} />
                </div>
            )}

            {/* Tier 2: Advanced Analytics */}
            <div className="tier-grid">
                <div className="tier-grid-item">
                    {hosts && hosts.length > 0 && <ScatterPlotAnalysis hosts={hosts} />}
                </div>
                <div className="tier-grid-item">
                    {hosts && hosts.length > 0 && <BoxPlotChart hosts={hosts} />}
                </div>
            </div>

            {/* Tier 3: Advanced Insights */}
            <div className="tier-grid">
                <div className="tier-grid-item full-width">
                    {hosts && hosts.length > 0 && <HostHealthTrends hosts={hosts} />}
                </div>
            </div>

            <div className="tier-grid">
                <div className="tier-grid-item">
                    {hosts && hosts.length > 0 && <CapacityForecast hosts={hosts} />}
                </div>
                
                <div className="tier-grid-item">
                    {orgMetrics && orgMetrics.length > 0 && <PerformanceBenchmark orgMetrics={orgMetrics} hosts={hosts} />}
                </div>
            </div>

            {/* Tier 4: Predictive & Advanced Analytics */}
            {/* <div className="tier-grid">
                <div className="tier-grid-item">
                    {orgMetrics && orgMetrics.length > 0 && <MetricsCorrelation hosts={hosts} />}
                </div>
                
                <div className="tier-grid-item">
                    {hosts && hosts.length > 0 && <AnomalyDetection hosts={hosts} />}
                </div>
            </div> */}

            <div className="tier-grid">
                <div className="tier-grid-item full-width">
                    {hosts && hosts.length > 0 && <HealthScoreTimeline hosts={hosts} />}
                </div>
            </div>

            {/* Tier 5: Additional Insights */}
            {/* <div className="tier-grid">
                <div className="tier-grid-item">
                    {orgMetrics && orgMetrics.length > 0 && <ResourceAllocation orgMetrics={orgMetrics} />}
                </div>
                <div className="tier-grid-item">
                    {hosts && hosts.length > 0 && <HostComparison hosts={hosts} />}
                </div>
            </div> */}

            {/* <div className="tier-grid">
                <div className="tier-grid-item full-width">
                    {hosts && hosts.length > 0 && <HealthMatrix hosts={hosts} />}
                </div>
            </div> */}

            {selectedHost && <HostDetails host={selectedHost} org={org} onClose={() => setSelectedHost(null)} />}
            {hosts && hosts.length > 0 && <HostsHeatmap hosts={hosts} />}
        </div>
    );
}

export default Dashboard;
