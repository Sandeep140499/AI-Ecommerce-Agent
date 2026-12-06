
import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "node:path";

import { config } from "./config.js";
import { logger } from "./utils/logger.js";

import reportRoutes from "./routes/report.routes.js";
import {
  errorMiddleware,
} from "./middleware/error.middleware.js";

const app = express();

const PORT = Number(process.env.PORT || 4000);

app.disable("x-powered-by");

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json({ limit: "1mb" }));

app.use(
  "/images",
  express.static(path.resolve(config.imageDir))
);

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "AI E-Commerce API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", reportRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

app.use(errorMiddleware);

app.listen(PORT, "127.0.0.1", () => {
  logger.success(
    `API running at http://localhost:${PORT}`
  );

  logger.info(
    "Serving existing AI agent reports"
  );
});
