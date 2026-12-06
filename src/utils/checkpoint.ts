
import {
  readFile,
  writeFile,
  mkdir,
  rename,
} from "node:fs/promises";

import path from "node:path";

import { config } from "../config.js";
import { logger } from "./logger.js";

export async function loadCheckpoint<T>(
  filename: string
): Promise<T | null> {
  const filePath = path.join(
    config.outputDir,
    filename
  );

  try {
    const content = await readFile(filePath, "utf-8");

    const data = JSON.parse(content) as T;

    logger.info(`Checkpoint loaded: ${filename}`);

    return data;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;

    if (code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

export async function saveCheckpoint<T>(
  filename: string,
  data: T
): Promise<void> {
  await mkdir(config.outputDir, {
    recursive: true,
  });

  const filePath = path.join(
    config.outputDir,
    filename
  );

  const temporaryPath = `${filePath}.tmp`;

  await writeFile(
    temporaryPath,
    JSON.stringify(data, null, 2),
    "utf-8"
  );

  await rename(temporaryPath, filePath);

  logger.success(`Checkpoint saved: ${filename}`);
}
