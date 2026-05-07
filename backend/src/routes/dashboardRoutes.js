/**
 * @file dashboardRoutes.js
 * @description API routes for fetching aggregated data for the dashboard.
 */

const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const checkRole = require("../middleware/checkRole");
const Report = require("../models/Report");
const SocialMediaPost = require("../models/SocialMediaPost");
const User = require("../models/User");

// Protect all dashboard routes so only authorized roles can access them
router.use(verifyToken, checkRole(['official', 'analyst', 'admin', 'citizen']));

// 👉 GET /dashboard/stats
router.get("/stats", async (req, res) => {
    // ... (This route is unchanged)
});

// 👉 GET /dashboard/reports-over-time
router.get("/reports-over-time", async (req, res) => {
    // ... (This route is unchanged)
});

// 👉 GET /dashboard/hazard-map
router.get("/hazard-map", async (req, res) => {
    // ... (This route is unchanged)
});

// 👉 GET /dashboard/leaderboard
router.get("/leaderboard", async (req, res) => {
    try {
        const topUsers = await Report.aggregate([
            // Counts all reports per user since there's no 'status' field
            { $group: { _id: '$userId', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: "$user" },
            {
                $project: {
                    _id: 0,
                    count: 1,
                    "user.name": 1,
                    "user.email": 1,
                }
            }
        ]);
        res.json(topUsers);
    } catch (err) {
        console.error("Error fetching leaderboard data:", err);
        res.status(500).json({ error: "Failed to fetch leaderboard." });
    }
});

module.exports = router;