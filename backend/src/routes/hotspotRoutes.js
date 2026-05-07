// routes/hotspotRoutes.js
const express = require('express');
const router = express.Router();
const { getHotspots } = require('../controllers/hotspotController');

router.route('/').get(getHotspots);

module.exports = router;