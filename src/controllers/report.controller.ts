
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";

async function readReport(filename: string) {
  const filePath = path.resolve(
    config.outputDir,
    filename
  );

  const content = await readFile(
    filePath,
    "utf-8"
  );

  return JSON.parse(content);
}

export async function getDashboard(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const [execution, sales] = await Promise.all([
      readReport("execution_summary.json"),
      readReport("sales_analysis.json"),
    ]);

    res.json({
      success: true,
      data: {
        execution,
        sales: sales.summary,
        monthlySales: sales.monthlySales,
        insights: sales.insights,
        topPerforming: sales.topPerforming,
      },
    });
  } catch (error) {
    next(error);
  }
}

function reportHandler(filename: string) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = await readReport(filename);

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  };
}

export const getProducts =
  reportHandler("products.json");

export const getCompetitors =
  reportHandler("competitors.json");

export const getSales =
  reportHandler("sales_analysis.json");

export const getImages =
  reportHandler("image_results.json");

export const getExecution =
  reportHandler("execution_summary.json");

const allowedReports = [
  "AI_Ecommerce_Report.xlsx",
  "products.json",
  "competitors.json",
  "sales_analysis.json",
  "image_results.json",
  "execution_summary.json",
];

export function downloadReport(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const filename = String(req.params.filename);

  if (!allowedReports.includes(filename)) {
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

  res.download(filePath, filename, error => {
    if (error) {
      next(error);
    }
  });
}
