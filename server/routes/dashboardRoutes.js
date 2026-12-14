const express = require('express');
const { getDashboardData } = require('../controllers/dashboardController');
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authMiddleware, adminOnly, getDashboardData);

module.exports = router;
