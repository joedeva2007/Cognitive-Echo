import express from "express";
import { createServer as createViteServer } from "vite";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const featherless = new OpenAI({
  apiKey: process.env.FEATHERLESS_API_KEY || "",
  baseURL: "https://api.featherless.ai/v1",
});

// API route for Featherless AI reasoning
app.post("/api/analyze/reasoning", async (req, res) => {
  try {
    const { metrics, transcript } = req.body;

    const prompt = `
      You are an expert AI Research Engineer specializing in Bio-Acoustics and Neuro-degenerative disease detection.
      Analyze the following acoustic micro-biometrics and transcript for early-stage markers of Parkinson’s and Alzheimer’s.
      
      Acoustic Metrics:
      ${JSON.stringify(metrics, null, 2)}
      
      Transcript:
      "${transcript}"
      
      Provide a detailed diagnostic reasoning report in Markdown format. 
      Focus on the correlation between the acoustic decay and lexical density.
      Be professional, clinical, and precise.
    `;

    const response = await featherless.chat.completions.create({
      model: "meta-llama/Meta-Llama-3.1-70B-Instruct",
      messages: [{ role: "user", content: prompt }],
    });

    res.json({ reasoning: response.choices[0].message.content });
  } catch (error: any) {
    console.error("Featherless AI Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// API route to test Featherless connection
app.get("/api/auth/test-featherless", async (req, res) => {
  try {
    if (!process.env.FEATHERLESS_API_KEY) {
      return res.status(400).json({ status: "missing_key", message: "FEATHERLESS_API_KEY is not set in environment variables." });
    }

    await featherless.chat.completions.create({
      model: "meta-llama/Meta-Llama-3.1-70B-Instruct",
      messages: [{ role: "user", content: "hi" }],
      max_tokens: 5,
    });

    res.json({ status: "ok", message: "Connection successful." });
  } catch (error: any) {
    console.error("Featherless Auth Test Error:", error);
    res.status(500).json({ status: "error", message: error.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
