const Stripe = require("stripe");

function getStripe() {
	return new Stripe(process.env.STRIPE_SECRET_KEY);
}

module.exports = { getStripe };
