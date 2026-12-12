const mongoose = require('mongoose');

let connecting = null;

async function connectDB() {
	if (mongoose.connection.readyState === 1) return;
	if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured. Set a valid MongoDB connection string.');
	if (!connecting) {
		connecting = mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 }).finally(() => {
			connecting = null;
		});
	}
	await connecting;
}

module.exports = { connectDB };
