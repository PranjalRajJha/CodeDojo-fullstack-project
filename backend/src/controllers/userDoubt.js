const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Tried in order. If a model is overloaded (503), out of free quota (429),
// retired (404) or too slow, the next one is used.
// Set GEMINI_MODELS=modelA,modelB in .env to change the list.
const MODELS = (process.env.GEMINI_MODELS ||
    "gemini-3.6-flash,gemini-3.1-flash-lite,gemini-flash-lite-latest")
    .split(",").map((m) => m.trim()).filter(Boolean);

const TIMEOUT_MS = 15000;

const withTimeout = (promise, ms) => Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("timed out")), ms)),
]);

const solveDoubt = async (req, res) => {
    const { message, problemTitle, description, starterCode, testCases } = req.body;

    if (!message) {
        return res.status(400).json({ message: "Please provide a question" });
    }

    const systemInstruction = `You are a coding instructor specialized to solve users doubt on data structure and algorithms, dont answer anything except users coding doubt.
Current Problem Context:
Problem Title: ${problemTitle}
Problem Description: ${description}
Problem testcases: ${JSON.stringify(testCases)}
Problem starter code: ${JSON.stringify(starterCode)}`;

    for (const model of MODELS) {
        try {
            const interaction = await withTimeout(ai.interactions.create({
                model,
                input: message,
                system_instruction: systemInstruction,
            }), TIMEOUT_MS);
            return res.status(200).json({ message: interaction.output_text });
        } catch (err) {
            console.error(`CHATBOT: ${model} failed (${err.status || ""} ${String(err.message).slice(0, 120)})`);
        }
    }

    res.status(503).json({
        message: "The AI assistant is busy right now. Please try again in a minute.",
    });
};

module.exports = { solveDoubt };
