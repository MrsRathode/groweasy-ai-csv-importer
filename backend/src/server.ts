import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import importRouter from "./routes/import.js";

// Fail fast: don't boot a server that will only discover it's misconfigured
// on the first real request.
const REQUIRED_ENV_VARS = ["GEMINI_API_KEY"] as const;
for (const key of REQUIRED_ENV_VARS) {
  if (!process.env[key]) {
    console.error(`Missing required environment variable: ${key}. See .env.example.`);
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 4000;

// In production this must be set explicitly to your deployed frontend origin -
// defaulting to "*" is fine for local dev only.
const corsOrigin = process.env.CORS_ORIGIN || "*";
if (corsOrigin === "*" && process.env.NODE_ENV === "production") {
  console.warn("WARNING: CORS_ORIGIN is not set in production. Falling back to '*' is not recommended.");
}
app.use(cors({ origin: corsOrigin }));

app.use(express.json({ limit: "1mb" }));

// Protects the AI-backed endpoints from being hammered (each request costs
// real money against the Gemini API key).
const importLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many import requests. Try again later." } },
});
app.use("/api/import", importLimiter);
app.use("/api/retry-rows", importLimiter);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.use("/api", importRouter);

// Generic error handler (e.g. multer file-type/size errors, unhandled throws)
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(400).json({ error: { code: "REQUEST_ERROR", message: err.message || "Something went wrong" } });
});

app.listen(PORT, () => {
  console.log(`GrowEasy CSV Importer backend running on http://localhost:${PORT}`);
});
