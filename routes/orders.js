const express = require("express");
const { requireAuth } = require("../middleware/auth");
const Order = require("../models/Order");

const router = express.Router();

// GET /api/orders/me → the logged-in user's purchases, newest first
router.get("/me", requireAuth, async (req, res) => {
	res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }));
});

module.exports = router;
