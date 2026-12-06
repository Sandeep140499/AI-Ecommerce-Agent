
import { Router } from "express";

import {
  getDashboard,
  getProducts,
  getCompetitors,
  getSales,
  getImages,
  getExecution,
  downloadReport,
} from "../controllers/report.controller.js";

import path from "node:path";
import { config } from "../config.js";

const router = Router();

router.get("/dashboard", getDashboard);

router.get("/products", getProducts);

router.get("/competitors", getCompetitors);

router.get("/sales", getSales);

router.get("/images", getImages);

router.get("/execution", getExecution);

router.get(
  "/reports/download/:filename",
  downloadReport
);


const allowedReports = new Set([
  "AI_Ecommerce_Report.xlsx",
  "products.json",
  "competitors.json",
  "sales_analysis.json",
  "image_results.json",
  "execution_summary.json",
]);

router.get("/reports/download/:filename", (req, res) => {
  const filename = req.params.filename;

  if (!allowedReports.has(filename)) {
    res.status(404).json({
      success: false,
      message: "Report not found",
    });

    return;
  }

  const filePath = path.resolve(
    config.outputDir,
    filename
  );

  res.download(filePath, filename, (error) => {
    if (error && !res.headersSent) {
      res.status(404).json({
        success: false,
        message: "Report file is unavailable",
      });
    }
  });
});


export default router;
