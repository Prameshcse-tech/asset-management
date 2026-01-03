import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AssetList.css';

function AssetList() {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [newAsset, setNewAsset] = useState({ name: '', type: '', status: 'Active' });

    useEffect(() => {
        fetchAssets();
    }, []);

    const fetchAssets = async () => {
        try {
            const response = await axios.get('/api/assets');
            setAssets(response.data.data);
            setLoading(false);
        } catch (err) {
            setError('Failed to fetch assets');
            setLoading(false);
        }
    };

    const handleAddAsset = async (e) => {
        e.preventDefault();
        if (!newAsset.name || !newAsset.type) {
            alert('Please fill in all fields');
            return;
        }

        try {
            const response = await axios.post('/api/assets', newAsset);
            setAssets([...assets, response.data.data]);
            setNewAsset({ name: '', type: '', status: 'Active' });
        } catch (err) {
            alert('Failed to add asset');
        }
    };

    const handleDeleteAsset = async (id) => {
        if (window.confirm('Are you sure you want to delete this asset?')) {
            try {
                await axios.delete(`/api/assets/${id}`);
                setAssets(assets.filter(a => a.id !== id));
            } catch (err) {
                alert('Failed to delete asset');
            }
        }
    };

    if (loading) return <div className="loading">Loading assets...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="asset-list-container">
            <form className="add-asset-form" onSubmit={handleAddAsset}>
                <h3>Add New Asset</h3>
                <input
                    type="text"
                    placeholder="Asset Name"
                    value={newAsset.name}
                    onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                    required
                />
                <input
                    type="text"
                    placeholder="Asset Type (e.g., Hardware, Software)"
                    value={newAsset.type}
                    onChange={(e) => setNewAsset({ ...newAsset, type: e.target.value })}
                    required
                />
                <select
                    value={newAsset.status}
                    onChange={(e) => setNewAsset({ ...newAsset, status: e.target.value })}
                >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Maintenance">Maintenance</option>
                </select>
                <button type="submit" className="btn-primary">Add Asset</button>
            </form>

            <div className="assets-grid">
                {assets.map((asset) => (
                    <div key={asset.id} className="asset-card">
                        <h4>{asset.name}</h4>
                        <p><strong>Type:</strong> {asset.type}</p>
                        <p><strong>Status:</strong> <span className={`status-${asset.status.toLowerCase()}`}>{asset.status}</span></p>
                        <button
                            className="btn-danger"
                            onClick={() => handleDeleteAsset(asset.id)}
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default AssetList;
