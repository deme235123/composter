require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { connectDB } = require("../config/database");
const User = require("../models/User");

// Creates a test customer and admin only if their emails are not taken. Changes nothing else.
async function main() {
	const accounts = [
		["Test User", process.env.TEST_USER_EMAIL, process.env.TEST_USER_PASSWORD, "customer"],
		["Test Admin", process.env.TEST_ADMIN_EMAIL, process.env.TEST_ADMIN_PASSWORD, "admin"],
	];
	if (accounts.some(([, email, password]) => !email || !password || password.length < 8)) {
		throw new Error("Set TEST_USER_* and TEST_ADMIN_* (passwords of 8+ characters) in .env");
	}
	await connectDB();
	for (const [name, email, password, role] of accounts) {
		if (await User.exists({ email: email.toLowerCase().trim() })) {
			console.log(`${role}: already exists`);
			continue;
		}
		await User.create({ name, email, role, passwordHash: await bcrypt.hash(password, 10) });
		console.log(`${role}: created`);
	}
	await mongoose.disconnect();
}

main().catch((err) => {
	console.error("Failed:", err.message);
	process.exit(1);
});
