const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    res.json({
        status: 'Backend server is running',
        timestamp: new Date().toISOString(),
    });
});

module.exports = router;
