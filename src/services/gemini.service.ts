
import { GoogleGenAI } from "@google/genai";

import { config } from "../config.js";
import { retry, sleep } from "../utils/retry.js";
import { logger } from "../utils/logger.js";

let client: GoogleGenAI | null = null;

const REQUEST_INTERVAL = 5000;

let nextRequestAt = 0;

let requestQueue: Promise<void> = Promise.resolve();

export function getGeminiClient(): GoogleGenAI {
  if (!config.geminiApiKey) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  if (!client) {
    client = new GoogleGenAI({
      apiKey: config.geminiApiKey,
    });
  }

  return client;
}

export function waitForGeminiSlot(): Promise<void> {
  const slot = requestQueue.then(async () => {
    const delay = Math.max(
      0,
      nextRequestAt - Date.now()
    );

    if (delay > 0) {
      logger.info(
        `Gemini rate limiter: Waiting ${(
          delay / 1000
        ).toFixed(1)} seconds`
      );

      await sleep(delay);
    }

    nextRequestAt = Date.now() + REQUEST_INTERVAL;
  });

  requestQueue = slot.catch(() => undefined);

  return slot;
}

export async function generateJSON<T>(
  prompt: string,
  validate: (data: unknown) => T
): Promise<T> {
  const ai = getGeminiClient();

  return retry(async () => {
    await waitForGeminiSlot();

    const response = await ai.models.generateContent({
      model: config.textModel,

      contents: prompt,

      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    });

    const text = response.text;

    if (!text) {
      throw new Error("Gemini returned an empty response");
    }

    const parsed: unknown = JSON.parse(text);

    return validate(parsed);
  }, "Gemini JSON generation");
}
