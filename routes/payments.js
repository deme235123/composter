const express = require("express");
const mongoose = require("mongoose");
const { connectDB } = require("../config/database");
const { requireAuth } = require("../middleware/auth");
const { getStripe } = require("../utils/stripe");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");

const router = express.Router();

const TITLE = "EcoPulse X1";
const COLORS = ["Matte Ocean", "Arctic White", "Deep Forest"];

// The composter is the only thing on sale. It is created in the database on first use.
async function getComposter(price) {
	const category = await Category.findOneAndUpdate(
		{ slug: "composters" },
		{ $setOnInsert: { name: "Composters" } },
		{ upsert: true, returnDocument: "after" }
	);
	return Product.findOneAndUpdate(
		{ title: TITLE },
		{
			$setOnInsert: {
				price,
				stock: Number(process.env.ECOPULSE_INITIAL_STOCK ?? 100),
				category: category._id,
			},
		},
		{ upsert: true, returnDocument: "after" }
	);
}

// POST /api/payments/create-checkout-session  { color } → { url } of Stripe's payment page
router.post("/create-checkout-session", requireAuth, async (req, res) => {
	const amount = Number(process.env.STRIPE_PRICE_AMOUNT);
	const clientUrl = (process.env.CLIENT_URL || "").replace(/\/+$/, "");
	if (!process.env.STRIPE_SECRET_KEY || !clientUrl || !Number.isInteger(amount) || amount <= 0) {
		return res.status(503).json({ message: "Payments are not configured on the server" });
	}
	const color = req.body?.color;
	if (!COLORS.includes(color)) return res.status(400).json({ message: "Choose a color" });

	await connectDB();
	const user = await User.findById(req.user.id);
	if (!user) return res.status(401).json({ message: "Login required" });
	if (user.isBlocked) return res.status(403).json({ message: "This account is blocked" });

	const product = await getComposter(amount / 100);
	if (product.stock < 1) return res.status(409).json({ message: "Sold out" });

	const session = await getStripe().checkout.sessions.create({
		mode: "payment",
		customer_email: user.email,
		line_items: [
			{
				quantity: 1,
				price_data: {
					currency: process.env.STRIPE_CURRENCY || "gel",
					unit_amount: amount,
					product_data: { name: `${TITLE} (${color})` },
				},
			},
		],
		metadata: { userId: user.id, productId: product.id, color },
		success_url: `${clientUrl}/?checkout=success`,
		cancel_url: `${clientUrl}/?checkout=cancelled`,
	});
	res.json({ url: session.url });
});

// Saves the order and takes one item from stock, once per Checkout Session
async function recordPaidSession(session) {
	const { userId, productId, color } = session.metadata || {};
	if (!userId || !productId) return; // not a session created by this app
	await Order.init(); // the unique index on stripeSessionId must exist first
	const total = session.amount_total / 100;

	await mongoose.connection.transaction(async (dbSession) => {
		if (await Order.exists({ stripeSessionId: session.id }).session(dbSession)) return;
		const stock = await Product.updateOne(
			{ _id: productId, stock: { $gt: 0 } },
			{ $inc: { stock: -1 } },
			{ session: dbSession }
		);
		if (!stock.modifiedCount) console.warn(`Paid order without stock, check session ${session.id}`);
		await Order.create(
			[
				{
					user: userId,
					items: [{ product: productId, title: `${TITLE} (${color})`, price: total, quantity: 1 }],
					total,
					status: "paid",
					paymentStatus: "paid",
					stripeSessionId: session.id,
				},
			],
			{ session: dbSession }
		);
	});
}

// POST /api/payments/webhook → called by Stripe. The body is raw (see server.js).
router.post("/webhook", async (req, res) => {
	let event;
	try {
		event = getStripe().webhooks.constructEvent(
			req.body,
			req.headers["stripe-signature"],
			process.env.STRIPE_WEBHOOK_SECRET
		);
	} catch (err) {
		console.error("Webhook rejected:", err.message);
		return res.status(400).json({ message: "Invalid webhook signature" });
	}
	if (event.type === "checkout.session.completed" && event.data.object.payment_status === "paid") {
		await recordPaidSession(event.data.object);
	}
	res.json({ received: true });
});

module.exports = router;
