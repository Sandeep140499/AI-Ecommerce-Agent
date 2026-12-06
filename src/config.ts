import "dotenv/config";

export const config = {
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  tavilyApiKey: process.env.TAVILY_API_KEY || "",

  textModel:
  process.env.GEMINI_TEXT_MODEL || "gemini-3.5-flash-lite",

 imageModel:
  process.env.GEMINI_IMAGE_MODEL ||
  "gemini-3.1-flash-image",

  inputFile:
    process.env.INPUT_FILE || "./input/test data.xlsx",

  outputDir: process.env.OUTPUT_DIR || "./output",
  imageDir: process.env.IMAGE_DIR || "./images",

  imageLimit: Number(process.env.IMAGE_LIMIT || 3),
  competitorLimit: Number(process.env.COMPETITOR_LIMIT || 5),
  maxRetries: Number(process.env.MAX_RETRIES || 3),
};