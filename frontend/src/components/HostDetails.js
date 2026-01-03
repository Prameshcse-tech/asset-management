import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/HostDetails.css';

function HostDetails({ host, org, onClose }) {
    const [locationData, setLocationData] = useState(host);
    const [mapLoaded, setMapLoaded] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Fetch location details from backend
        const fetchLocationDetails = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`/api/${org}/host-location/${host.name}`);
                setLocationData(response.data.data);
                setError(null);
            } catch (err) {
                console.error('Error fetching location details:', err);
                setLocationData(host); // Fallback to passed data
                setError(err.response?.data?.error || 'Failed to fetch location details');
            } finally {
                setLoading(false);
            }
        };

        fetchLocationDetails();
    }, [host, org]);

    useEffect(() => {
        if (locationData && window.L && mapLoaded === false && !loading) {
            // Initialize map with Leaflet
            setTimeout(() => {
                const mapElement = document.getElementById('host-map');
                if (mapElement && mapElement.childNodes.length === 0) {
                    // Default coordinates if not available
                    const lat = locationData.latitude || 28.6139;
                    const lng = locationData.longitude || 77.2090;

                    const map = window.L.map('host-map').setView([lat, lng], 13);

                    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                        attribution: '© OpenStreetMap contributors',
                        maxZoom: 19,
                    }).addTo(map);

                    window.L.marker([lat, lng]).addTo(map)
                        .bindPopup(`<strong>${locationData.name}</strong><br/>Lab: ${locationData.lab}<br/>Status: ${locationData.status}<br/>Building: ${locationData.building}`)
                        .openPopup();

                    setMapLoaded(true);
                }
            }, 100);
        }
    }, [locationData, mapLoaded, loading]);

    if (!locationData) return null;

    return (
        <div className="host-details-overlay" onClick={onClose}>
            <div className="host-details-modal" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>✕</button>

                {loading && <div className="loading-indicator">Loading location details...</div>}
                {error && <div className="error-message">⚠️ {error}</div>}

                <div className="details-content">
                    <div className="details-header">
                        <h2>{locationData.name}</h2>
                        <span className={`status-badge ${locationData.status}`}>{locationData.status.toUpperCase()}</span>
                    </div>

                    <div className="details-grid">
                        <div className="details-section">
                            <h3>📊 Host Information</h3>
                            <div className="info-table">
                                <div className="info-row">
                                    <span className="info-label">Lab:</span>
                                    <span className="info-value">{locationData.lab}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Building:</span>
                                    <span className="info-value">{locationData.building}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Floor:</span>
                                    <span className="info-value">{locationData.floor}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">CPU Usage:</span>
                                    <span className="info-value">{locationData.cpu}%</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Memory Usage:</span>
                                    <span className="info-value">{locationData.mem}%</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Disk Usage:</span>
                                    <span className="info-value">{locationData.disk}%</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Health:</span>
                                    <span className={`health-badge ${locationData.health}`}>{locationData.health.toUpperCase()}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Uptime:</span>
                                    <span className="info-value">{locationData.uptimeFormatted}</span>
                                </div>
                            </div>
                        </div>

                        <div className="details-section map-section">
                            <h3>📍 Location Map</h3>
                            <div id="host-map" className="leaflet-map"></div>
                            <div className="location-info">
                                <p><strong>Region:</strong> {locationData.region}</p>
                                <p><strong>City:</strong> {locationData.city}</p>
                                <p><strong>Latitude:</strong> {locationData.latitude}</p>
                                <p><strong>Longitude:</strong> {locationData.longitude}</p>
                                <p><strong>Last Seen:</strong> {new Date(locationData.lastSeen).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default HostDetails;
