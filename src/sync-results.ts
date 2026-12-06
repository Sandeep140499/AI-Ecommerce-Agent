
import { config } from "./config.js";

import {
  loadCheckpoint,
  saveCheckpoint,
} from "./utils/checkpoint.js";

import { logger } from "./utils/logger.js";

import type { generateProductContent } from "./agents/content.agent.js";
import type { analyseCompetitors } from "./agents/competitor.agent.js";
import type { generateLifestyleImages } from "./agents/image.agent.js";
import type { analyseSales } from "./agents/sales.agent.js";

type ContentResult = Awaited<
  ReturnType<typeof generateProductContent>
>;

type CompetitorResult = Awaited<
  ReturnType<typeof analyseCompetitors>
>;

type ImageResult = Awaited<
  ReturnType<typeof generateLifestyleImages>
>;

type SalesResult = ReturnType<typeof analyseSales>;

async function main() {
  logger.info("Synchronizing existing agent results");

  const content = await loadCheckpoint<ContentResult>(
    "products.json"
  );

  const competitors =
    await loadCheckpoint<CompetitorResult>(
      "competitors.json"
    );

  const images = await loadCheckpoint<ImageResult>(
    "image_results.json"
  );

  const sales = await loadCheckpoint<SalesResult>(
    "sales_analysis.json"
  );

  const previous = await loadCheckpoint<
    Record<string, unknown>
  >("execution_summary.json");

  if (!content || !competitors || !images || !sales) {
    throw new Error("Required agent output files are missing");
  }

  const errors = [
    ...content.errors.map(
      (item) => `Content ${item.sku}: ${item.error}`
    ),

    ...competitors.errors.map(
      (item) => `Competitor ${item.sku}: ${item.error}`
    ),

    ...images.errors.map(
      (item) => `Image ${item.sku}: ${item.error}`
    ),
  ];

  const summary = {
    ...previous,

    completedAt:
      previous?.completedAt ?? new Date().toISOString(),

    synchronizedAt: new Date().toISOString(),

    status:
      errors.length > 0
        ? "completed_with_errors"
        : "completed",

    testMode: false,

    totalVendorProducts: content.totalProducts,

    totalSalesRecords: sales.summary.totalOrderLines,

    sales: sales.summary,

    content: {
      successful: content.successful,
      failed: content.failed,
    },

    competitors: {
      selected: competitors.selectedProducts,
      matched: competitors.productsWithMatches,
    },

    images: {
      selected: images.selectedProducts,
      successful: images.successful,
      failed: images.failed,
    },

    excelReport: {
      generated: false,
      path: null,
    },

    errors,
  };

  await saveCheckpoint(
    "execution_summary.json",
    summary
  );

  logger.success("Execution summary synchronized");

  console.table({
    Products: {
      Successful: content.successful,
      Failed: content.failed,
    },

    Competitors: {
      Successful: competitors.productsWithMatches,
      Failed: competitors.errors.length,
    },

    Images: {
      Successful: images.successful,
      Failed: images.failed,
    },
  });

  console.log("Remaining errors:", errors.length);
  console.log("Output directory:", config.outputDir);
}

main().catch((error) => {
  logger.error(String(error));
  process.exitCode = 1;
});
