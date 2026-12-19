const express = require("express");

const router = express.Router();

const MODELS = ["gemini-3.5-flash", "gemini-3.5-flash-lite"];
const INSTRUCTION =
	"You are the assistant of EcoPulse, a smart kitchen composter. Answer questions about the composter, " +
	"composting and food waste. Be brief and reply in the user's language (Georgian by default).";

// POST /api/ai/chat  { message, history?: [{ role: "user"|"model", text }], model? } → { reply }
router.post("/chat", async (req, res) => {
	const { message, history = [], model } = req.body || {};
	if (typeof message !== "string" || !message.trim() || message.length > 2000) {
		return res.status(400).json({ message: "message must be 1 to 2000 characters" });
	}
	if (!process.env.GEMINI_API_KEY) {
		return res.status(503).json({ message: "AI chat is not configured on the server" });
	}

	const fallback = process.env.GEMINI_MODEL || MODELS[0];
	const chosen = MODELS.includes(model) ? model : fallback;

	const turns = (Array.isArray(history) ? history : [])
		.filter((turn) => ["user", "model"].includes(turn?.role) && typeof turn.text === "string")
		.slice(-10)
		.map((turn) => ({ role: turn.role, parts: [{ text: turn.text.slice(0, 4000) }] }));

	const response = await fetch(
		`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosen)}:generateContent`,
		{
			method: "POST",
			headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
			body: JSON.stringify({
				systemInstruction: { parts: [{ text: INSTRUCTION }] },
				contents: [...turns, { role: "user", parts: [{ text: message }] }],
			}),
			signal: AbortSignal.timeout(25000),
		}
	);
	const data = await response.json().catch(() => ({}));
	const reply = data.candidates?.[0]?.content?.parts
		?.filter((part) => !part.thought)
		.map((part) => part.text || "")
		.join("");
	if (!response.ok || !reply) {
		console.error("Gemini request failed:", response.status, data.error?.message || "empty reply");
		return res.status(502).json({ message: "The AI service could not answer. Try again." });
	}
	res.json({ reply });
});

module.exports = router;
