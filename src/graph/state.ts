
import { Annotation } from "@langchain/langgraph";

import type { WorkbookData } from "../types.js";
import type { analyseSales } from "../agents/sales.agent.js";
import type { generateProductContent } from "../agents/content.agent.js";
import type { analyseCompetitors } from "../agents/competitor.agent.js";
import type { generateLifestyleImages } from "../agents/image.agent.js";

export const AgentState = Annotation.Root({
  inputFile: Annotation<string>(),

  testMode: Annotation<boolean>(),

  workbook: Annotation<WorkbookData>(),

  salesResult: Annotation<
    ReturnType<typeof analyseSales>
  >(),

  contentResult: Annotation<
    Awaited<ReturnType<typeof generateProductContent>>
  >(),

  competitorResult: Annotation<
    Awaited<ReturnType<typeof analyseCompetitors>>
  >(),

  imageResult: Annotation<
    Awaited<ReturnType<typeof generateLifestyleImages>>
  >(),

  errors: Annotation<string[]>({
    reducer: (previous, next) => [
      ...previous,
      ...next,
    ],
    default: () => [],
  }),
});

export type WorkflowState = typeof AgentState.State;
