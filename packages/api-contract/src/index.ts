import { z } from "zod";

export const WikiResultSchema = z.object({
  title: z.string(),
  snippet: z.string(),
  thumbnailUrl: z.url().optional(),
});

export const SearchResultsSchema = z.object({
  total: z.number().int().nonnegative(),
  list: z.array(WikiResultSchema),
});

export const MediaTypeSchema = z.enum(["movie", "series", "game", "comic", "book"]);

export const WikipediaPageSummarySchema = z.object({
  title: z.string(),
  pageid: z.number().int().positive(),
  url: z.url().optional(),
  description: z.string().optional(),
  extract: z.string(),
  thumbnailUrl: z.url().optional(),
  mediaType: MediaTypeSchema.optional(),
});

export const ApiErrorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
});

export type WikiResult = z.infer<typeof WikiResultSchema>;
export type SearchResults = z.infer<typeof SearchResultsSchema>;
export type WikipediaPageSummary = z.infer<typeof WikipediaPageSummarySchema>;
export type MediaType = z.infer<typeof MediaTypeSchema>;
export type ApiError = z.infer<typeof ApiErrorSchema>;
