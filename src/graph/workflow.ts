
import {
  StateGraph,
  START,
  END,
} from "@langchain/langgraph";

import {
  AgentState,
  type WorkflowState,
} from "./state.js";

import { logger } from "../utils/logger.js";
import { saveCheckpoint } from "../utils/checkpoint.js";

import { readWorkbook } from "../services/excel.service.js";
import { generateExcelReport } from "../services/report.service.js";

import { analyseSales } from "../agents/sales.agent.js";
import { generateProductContent } from "../agents/content.agent.js";
import { analyseCompetitors } from "../agents/competitor.agent.js";
import { generateLifestyleImages } from "../agents/image.agent.js";

// Normalize errors
function getError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : String(error);
}

// NODE 1: Excel ingestion
async function loadData(state: WorkflowState) {
  logger.info("NODE: Excel ingestion");

  // Protect production checkpoints
  if (state.testMode) {
    throw new Error(
      "Test mode is temporarily disabled to protect " +
      "production checkpoints. Use npm run test instead."
    );
  }

  const workbook = await readWorkbook(
    state.inputFile
  );

  logger.success(
    `Workbook loaded: ${workbook.products.length} products, ` +
    `${workbook.sales.length} sales records`
  );

  return { workbook };
}

// NODE 2: Sales analysis
async function salesNode(state: WorkflowState) {
  logger.info("NODE: Sales analysis");

  try {
    const salesResult = analyseSales(
      state.workbook.sales
    );

    await saveCheckpoint(
      "sales_analysis.json",
      salesResult
    );

    logger.success("Sales analysis completed");

    return { salesResult };
  } catch (error) {
    const message = getError(error);

    logger.error(`Sales analysis failed: ${message}`);

    return {
      errors: [`Sales: ${message}`],
    };
  }
}

// NODE 3: Product content generation
async function contentNode(state: WorkflowState) {
  logger.info("NODE: Product content generation");

  try {
    const contentResult =
      await generateProductContent(
        state.workbook.products,
        "products.json"
      );

    logger.info(
      `Product content: ${contentResult.successful}/${contentResult.totalProducts} successful`
    );

    return {
      contentResult,

      errors: contentResult.errors.map(
        item => `Content ${item.sku}: ${item.error}`
      ),
    };
  } catch (error) {
    const message = getError(error);

    logger.error(`Content agent failed: ${message}`);

    return {
      errors: [`Content: ${message}`],
    };
  }
}

// NODE 4: Competitor research
async function competitorNode(state: WorkflowState) {
  logger.info("NODE: Competitor research");

  try {
    const competitorResult =
      await analyseCompetitors(
        state.workbook.products,
        "competitors.json"
      );

    logger.info(
      `Competitor research: ${competitorResult.productsWithMatches}/${competitorResult.selectedProducts} matched`
    );

    return {
      competitorResult,

      errors: competitorResult.errors.map(
        item => `Competitor ${item.sku}: ${item.error}`
      ),
    };
  } catch (error) {
    const message = getError(error);

    logger.error(
      `Competitor agent failed: ${message}`
    );

    return {
      errors: [`Competitor: ${message}`],
    };
  }
}

// NODE 5: Lifestyle image generation
async function imageNode(state: WorkflowState) {
  logger.info("NODE: Lifestyle image generation");

  try {
    const imageResult =
      await generateLifestyleImages(
        state.workbook.products,
        "image_results.json"
      );

    logger.info(
      `Lifestyle images: ${imageResult.successful}/${imageResult.selectedProducts} generated`
    );

    return {
      imageResult,

      errors: imageResult.errors.map(
        item => `Image ${item.sku}: ${item.error}`
      ),
    };
  } catch (error) {
    const message = getError(error);

    logger.error(`Image agent failed: ${message}`);

    return {
      errors: [`Image: ${message}`],
    };
  }
}

// NODE 6: Final reporting
async function reportNode(state: WorkflowState) {
  logger.info("NODE: Final execution report");

  const errors = [...state.errors];

  let reportPath: string | null = null;

  // Generate consolidated Excel report
  try {
    reportPath = await generateExcelReport(state);

    logger.success(
      `Excel report generated: ${reportPath}`
    );
  } catch (error) {
    const message = getError(error);

    errors.push(`Excel report: ${message}`);

    logger.error(
      `Excel report failed: ${message}`
    );
  }

  const contentTotal =
    state.contentResult?.totalProducts ??
    state.workbook.products.length;

  const contentSuccessful =
    state.contentResult?.successful ?? 0;

  const competitorSelected =
    state.competitorResult?.selectedProducts ?? 0;

  const competitorMatched =
    state.competitorResult?.productsWithMatches ?? 0;

  const imageSelected =
    state.imageResult?.selectedProducts ?? 0;

  const imageSuccessful =
    state.imageResult?.successful ?? 0;

  // Check whether requested outputs are incomplete
  const incomplete =
    !state.salesResult ||
    !state.contentResult ||
    !state.competitorResult ||
    !state.imageResult ||
    contentSuccessful < contentTotal ||
    competitorMatched < competitorSelected ||
    imageSuccessful < imageSelected;

  // Prepare execution summary
  const summary = {
    completedAt: new Date().toISOString(),

    status: errors.length
      ? "completed_with_errors"
      : incomplete
        ? "completed_with_warnings"
        : "completed",

    testMode: state.testMode,

    totalVendorProducts:
      state.workbook.products.length,

    totalSalesRecords:
      state.workbook.sales.length,

    sales:
      state.salesResult?.summary ?? null,

    content: {
      total: contentTotal,

      successful: contentSuccessful,

      failed:
        state.contentResult?.failed ?? 0,
    },

    competitors: {
      selected: competitorSelected,

      matched: competitorMatched,

      failed:
        state.competitorResult?.errors.length ?? 0,
    },

    images: {
      selected: imageSelected,

      successful: imageSuccessful,

      failed:
        state.imageResult?.failed ?? 0,
    },

    excelReport: {
      generated: reportPath !== null,
      path: reportPath,
    },

    errors,
  };

  // Save final execution summary atomically
  await saveCheckpoint(
    "execution_summary.json",
    summary
  );

  // Display execution results
  console.log("\n====================================");
  console.log(" AI E-COMMERCE AGENT EXECUTION");
  console.log("====================================\n");

  console.table({
    "Product Content": {
      Selected: contentTotal,
      Successful: contentSuccessful,
      Failed: summary.content.failed,
    },

    "Competitor Research": {
      Selected: competitorSelected,
      Successful: competitorMatched,
      Failed: summary.competitors.failed,
    },

    "Lifestyle Images": {
      Selected: imageSelected,
      Successful: imageSuccessful,
      Failed: summary.images.failed,
    },
  });

  console.log(
    "Sales records:",
    summary.totalSalesRecords
  );

  console.log(
    "Execution status:",
    summary.status
  );

  console.log(
    "Total errors:",
    errors.length
  );

  console.log(
    "Excel report:",
    reportPath ?? "Unavailable"
  );

  console.log("\n====================================\n");

  logger.success("Execution summary saved");

  // Return only newly added errors
  return {
    errors: errors.slice(state.errors.length),
  };
}

// LangGraph workflow orchestration
export const workflow = new StateGraph(AgentState)

  .addNode("loadData", loadData)
  .addNode("sales", salesNode)
  .addNode("content", contentNode)
  .addNode("competitors", competitorNode)
  .addNode("images", imageNode)
  .addNode("report", reportNode)

  .addEdge(START, "loadData")
  .addEdge("loadData", "sales")
  .addEdge("sales", "content")
  .addEdge("content", "competitors")
  .addEdge("competitors", "images")
  .addEdge("images", "report")
  .addEdge("report", END)

  .compile();
