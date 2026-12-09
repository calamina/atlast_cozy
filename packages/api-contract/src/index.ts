import { z } from "zod";

export const WikiResultSchema = z.object({
  title: z.string(),
  pageid: z.number().int().positive(),
  snippet: z.string(),
  thumbnailUrl: z.url().optional(),
});

export const SearchResultsSchema = z.object({
  total: z.number().int().nonnegative(),
  list: z.array(WikiResultSchema),
});

export const ApiErrorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
});

export type WikiResult = z.infer<typeof WikiResultSchema>;
export type SearchResults = z.infer<typeof SearchResultsSchema>;
export type ApiError = z.infer<typeof ApiErrorSchema>;
