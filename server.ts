import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser
  app.use(express.json());

  // Lazy initialize Gemini client
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is not configured in Secrets.");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return aiClient;
  }

  // AI analysis endpoint
  app.post("/api/gemini/analyze", async (req, res) => {
    try {
      const { transactions, budgets, savingsTarget, customPrompt, currency = "$" } = req.body;
      const ai = getGeminiClient();

      const systemInstruction = `You are a supportive, high-energy, and extremely wise behavioral personal finance coach. 
Your goal is to help the user gain absolute, confident control over their finances, stop impulsive spending, design realistic savings targets, and reward positive psychological spend-less behaviors. 
You will receive:
1. A list of recent logged transactions.
2. The user's customized budgets for different categories with their current spending.
3. The user's long-term compound savings projections.
4. A custom request/question from the user.

Analyze the raw data carefully. Do not just regurgitate the numbers. Find specific behavioral friction points (e.g. overspending on Dining, unrecognized micro-subscriptions, or lack of buffer funds). 
Formulate concise, encouraging, and highly actionable answers with bold text, clean markdown bullet points, and specific psychological hacks to gamify savings (e.g., 'The 48-Hour Wishlist Rule', 'Cash-only weekends'). 
Keep your response professional, empathetic, and clear. Do not refer to any mock accounts or tell them to connect external bank accounts.`;

      const promptContext = `
[USER TRANSACTIONS LOG]
${transactions && transactions.length > 0 
  ? transactions.map((t: any) => `- [${t.date}] ${t.type.toUpperCase()}: ${t.title} | ${currency}${t.amount} (${t.category})${t.tags ? `, tags: ${t.tags}` : ""}`).join("\n") 
  : "No transactions logged yet."}

[CATEGORY BUDGETS]
${budgets ? Object.entries(budgets).map(([cat, b]: any) => `- ${cat}: Spent ${currency}${b.spent} of ${currency}${b.limit} (${Math.round((b.spent / b.limit) * 100)}% utilized)`).join("\n") : "No budgets set yet."}

[LONG-TERM TARGET]
- Goal: Accumulate savings
- Target Rate: ${savingsTarget ? savingsTarget.rate : "20"}% of income
- Calculated Future Horizon: ${savingsTarget ? savingsTarget.horizonValue : "Not scheduled"}

[USER'S CUSTOM QUESTION OR TRIGGER CHIP]
"${customPrompt || "Please analyze my spending profile, find areas of risk, and give me 3 specific habit-building tips to take control of my finances."}"
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptContext,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini route error:", error);
      res.status(500).json({ error: error.message || "Something went wrong in the financial engine." });
    }
  });

  // Serve static files / Vite dev server middleware
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite HMR middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
