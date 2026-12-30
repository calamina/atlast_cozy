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

export const MediaType = {
  MOVIE: "movie",
  SERIES: "series",
  GAME: "game",
  COMIC: "comic",
  BOOK: "book",
} as const;

export const MediaTypeSchema = z.enum(MediaType);

export const MediaStatus = {
  COMPLETED: "completed",
  PLANNING: "planning",
  ONGOING: "ongoing",
  DROPPED: "dropped",
  PAUSED: "paused",
} as const;

export const MediaStatusSchema = z.enum(MediaStatus);

export const WikipediaPageSummarySchema = z.object({
  title: z.string(),
  pageid: z.number().int().positive(),
  url: z.url().optional(),
  description: z.string().optional(),
  extract: z.string(),
  thumbnailUrl: z.url().optional(),
  type: MediaTypeSchema.optional(),
});

export const ApiErrorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
});

export interface MediaForm {
  favorite: boolean;
  status: MediaStatus | undefined;
  type: MediaType | undefined;
  rating: number | undefined;
  note: string | undefined;
  tags: Array<string>;
}

export type WikiResult = z.infer<typeof WikiResultSchema>;
export type SearchResults = z.infer<typeof SearchResultsSchema>;
export type WikipediaPageSummary = z.infer<typeof WikipediaPageSummarySchema>;
export type MediaType = z.infer<typeof MediaTypeSchema>;
export type MediaStatus = z.infer<typeof MediaStatusSchema>;
export type ApiError = z.infer<typeof ApiErrorSchema>;
