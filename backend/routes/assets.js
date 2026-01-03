const express = require('express');
const router = express.Router();

// Sample assets data
let assets = [
    { id: 1, name: 'Server-01', type: 'Hardware', status: 'Active' },
    { id: 2, name: 'Database-01', type: 'Software', status: 'Active' },
];

// Get all assets
router.get('/', (req, res) => {
    res.json({
        success: true,
        data: assets,
    });
});

// Get asset by ID
router.get('/:id', (req, res) => {
    const asset = assets.find(a => a.id === parseInt(req.params.id));
    if (!asset) {
        return res.status(404).json({
            success: false,
            message: 'Asset not found',
        });
    }
    res.json({
        success: true,
        data: asset,
    });
});

// Create new asset
router.post('/', (req, res) => {
    const { name, type, status } = req.body;

    if (!name || !type || !status) {
        return res.status(400).json({
            success: false,
            message: 'Missing required fields',
        });
    }

    const newAsset = {
        id: assets.length + 1,
        name,
        type,
        status,
    };

    assets.push(newAsset);
    res.status(201).json({
        success: true,
        data: newAsset,
    });
});

// Update asset
router.put('/:id', (req, res) => {
    const asset = assets.find(a => a.id === parseInt(req.params.id));
    if (!asset) {
        return res.status(404).json({
            success: false,
            message: 'Asset not found',
        });
    }

    Object.assign(asset, req.body);
    res.json({
        success: true,
        data: asset,
    });
});

// Delete asset
router.delete('/:id', (req, res) => {
    const index = assets.findIndex(a => a.id === parseInt(req.params.id));
    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: 'Asset not found',
        });
    }

    const deletedAsset = assets.splice(index, 1);
    res.json({
        success: true,
        data: deletedAsset[0],
    });
});

module.exports = router;
