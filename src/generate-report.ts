
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { config } from "./config.js";
import { logger } from "./utils/logger.js";

import { readWorkbook } from "./services/excel.service.js";
import { generateExcelReport } from "./services/report.service.js";

import type { WorkflowState } from "./graph/state.js";

async function readJSON<T>(
  filename: string
): Promise<T> {
  const filePath = path.join(
    config.outputDir,
    filename
  );

  const content = await readFile(
    filePath,
    "utf-8"
  );

  return JSON.parse(content) as T;
}

async function main() {
  logger.info(
    "Generating Excel report from existing results"
  );

  const workbook = await readWorkbook(
    config.inputFile
  );

  const salesResult = await readJSON<
    WorkflowState["salesResult"]
  >("sales_analysis.json");

  const contentResult = await readJSON<
    WorkflowState["contentResult"]
  >("products.json");

  const competitorResult = await readJSON<
    WorkflowState["competitorResult"]
  >("competitors.json");

  const imageResult = await readJSON<
    WorkflowState["imageResult"]
  >("image_results.json");

  const summary = await readJSON<{
    testMode: boolean;
    errors: string[];
    [key: string]: unknown;
  }>("execution_summary.json");

  if (
    summary.testMode ||
    contentResult.totalProducts !== workbook.products.length
  ) {
    throw new Error(
      "Full workflow results are required."
    );
  }

  const state: WorkflowState = {
    inputFile: config.inputFile,
    testMode: false,
    workbook,
    salesResult,
    contentResult,
    competitorResult,
    imageResult,
    errors: summary.errors ?? [],
  };

  const reportPath =
    await generateExcelReport(state);

  await writeFile(
    path.join(
      config.outputDir,
      "execution_summary.json"
    ),
    JSON.stringify(
      {
        ...summary,
        reportGeneratedAt: new Date().toISOString(),
        excelReport: {
          generated: true,
          path: reportPath,
        },
      },
      null,
      2
    )
  );

  logger.success(
    `Excel report generated: ${reportPath}`
  );

  logger.success(
    "No external API requests were required"
  );
}

main().catch(error => {
  logger.error(
    error instanceof Error
      ? error.message
      : String(error)
  );

  process.exitCode = 1;
});
