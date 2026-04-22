import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API Routes
app.post("/api/audit", async (req, res) => {
  const { title, description } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY not configured on server." });
  }

  try {
    const genAI = new GoogleGenAI({ apiKey });
    // @ts-ignore
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: "You are the Axiom Technical Auditor for ProofVault. Analyze projects and provide a highly technical, futuristic audit note (max 40 words). Focus on architecture and logic integrity. Conclude with a 'System Axiom Score' (e.g., 94.2/100)."
    });

    const result = await model.generateContent(`Project Title: ${title}\nProject Description: ${description}`);
    res.json({ audit: result.response.text() });
  } catch (error) {
    console.error("Gemini Server Error:", error);
    res.status(500).json({ error: "Audit generation failed." });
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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
