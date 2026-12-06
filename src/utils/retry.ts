
import { config } from "../config.js";
import { logger } from "./logger.js";

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : String(error);
}

export async function retry<T>(
  operation: () => Promise<T>,
  label = "Operation",
  maxAttempts = config.maxRetries
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      const message = getErrorMessage(error);

      const status = Number(
        (error as { status?: number })?.status
      );

      const permanentError =
        [400, 401, 403, 404].includes(status) ||
        /API_KEY_INVALID|PERMISSION_DENIED|NOT_FOUND/i.test(
          message
        );

      const zeroQuota =
        /limit:\s*0\b/i.test(message) ||
        /"quotaValue"\s*:\s*"?0"?\s*[,}]/i.test(message);

      if (permanentError || zeroQuota) {
        logger.warn(`${label}: Non-retryable error`);
        throw error;
      }

      if (attempt >= maxAttempts) {
        break;
      }

      const isRateLimit =
        status === 429 ||
        /429|RESOURCE_EXHAUSTED|quota exceeded/i.test(
          message
        );

      const retryMatch =
        message.match(
          /"retryDelay"\s*:\s*"([\d.]+)s"/i
        ) ||
        message.match(
          /retry in\s+([\d.]+)\s*s/i
        );

      const suggestedDelay = retryMatch
        ? Math.ceil(Number(retryMatch[1]) * 1000)
        : 0;

      // Avoid waiting for hours when daily quota is exhausted.
      if (suggestedDelay > 120_000) {
        logger.warn(
          `${label}: Quota unavailable for an extended period`
        );

        throw error;
      }

      const delay = isRateLimit
        ? Math.max(5000, suggestedDelay + 1000)
        : Math.min(1000 * 2 ** (attempt - 1), 30000);

      logger.warn(
        `${label}: Attempt ${attempt}/${maxAttempts} failed. ` +
        `Retrying in ${Math.ceil(delay / 1000)} seconds`
      );

      await sleep(delay);
    }
  }

  throw lastError;
}
