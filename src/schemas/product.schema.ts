import { z } from "zod";

export const productContentSchema = z.object({
  title: z.string().min(10).max(200),

  description: z.string().min(30),

  features: z.array(
    z.string().min(5)
  ).length(5),
});

export type GeneratedProductContent = z.infer<
  typeof productContentSchema
>;