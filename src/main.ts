
import { config } from "./config.js";
import { workflow } from "./graph/workflow.js";
import { logger } from "./utils/logger.js";

async function main() {
  logger.info(
    "Starting LangGraph AI E-Commerce Agent"
  );

  const args = process.argv.slice(2);

  const testMode = args.includes("--test");

  const inputIndex = args.indexOf("--input");

  const inputFile =
    inputIndex >= 0
      ? args[inputIndex + 1]
      : config.inputFile;

  if (!inputFile) {
    throw new Error("Input workbook is required");
  }

  const result = await workflow.invoke({
    inputFile,
    testMode,
    errors: [],
  });

  if (result.errors.length > 0) {
    logger.warn(
      `Workflow completed with ${result.errors.length} errors`
    );

    process.exitCode = 1;
  } else {
    logger.success(
      "All agents completed successfully"
    );
  }
}

main().catch(error => {
  logger.error(
    error instanceof Error
      ? error.message
      : String(error)
  );

  process.exitCode = 1;
});
