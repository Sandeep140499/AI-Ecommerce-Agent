
import { config } from "../config.js";
import { retry } from "../utils/retry.js";

export interface SearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

export async function searchWeb(
  query: string
): Promise<SearchResult[]> {
  if (!config.tavilyApiKey) {
    throw new Error("TAVILY_API_KEY is missing");
  }

  return retry(async () => {
    const response = await fetch(
      "https://api.tavily.com/search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.tavilyApiKey}`,
        },
        body: JSON.stringify({
          query,
          search_depth: "basic",
          max_results: 8,
          include_answer: false,
          include_raw_content: false,
        }),
        signal: AbortSignal.timeout(30000),
      }
    );

    if (!response.ok) {
      throw Object.assign(
        new Error(`Tavily API failed: ${response.status}`),
        { status: response.status }
      );
    }

    const data = await response.json() as {
      results: SearchResult[];
    };

    return data.results || [];
  }, "Tavily web search");
}
