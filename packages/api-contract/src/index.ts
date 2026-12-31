import { z } from "zod";

export const API_PATHS = {
  ROOT: "/api",
  AUTH: "/api/auth",
  SEARCH: "/search",
  MEDIA: "/media",
  COLLECTION: "/collection",
} as const;

export const ApiErrorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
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

export const MediaUserDataSchema = z.object({
  favorite: z.boolean(),
  status: MediaStatusSchema.optional().default(MediaStatus.COMPLETED),
  type: MediaTypeSchema.optional(),
  rating: z.number().int().min(1).max(10).optional(),
  note: z
    .string()
    .trim()
    .max(3000, { message: "Note must be 3,000 characters or fewer." })
    .transform((note) => note || undefined)
    .optional(),
  tags: z
    .array(z.string().trim().max(20, { message: "Tags must be 20 characters or fewer." }))
    .max(10, { message: "You can add at most 10 tags." })
    .default([])
    .transform((tags) => {
      const seen = new Set<string>();
      return tags.filter((tag) => {
        const normalizedTag = tag.toLowerCase();
        if (!normalizedTag || seen.has(normalizedTag)) {
          return false;
        }
        seen.add(normalizedTag);
        return true;
      });
    }),
});

export const MediaSummarySchema = z.object({
  title: z.string(),
  pageid: z.number().int().positive(),
  url: z.url().optional(),
  description: z.string().optional(),
  extract: z.string(),
  thumbnailUrl: z.url().optional(),
  type: MediaTypeSchema.optional(),
});

export const MediaAddRequestSchema = z.object({
  wikipediaPageId: z.number().int().positive(),
  userData: MediaUserDataSchema,
});

export const MediaSearchResultSchema = z.object({
  title: z.string(),
  snippet: z.string(),
  thumbnailUrl: z.url().optional(),
});

export const MediaSearchResultsSchema = z.object({
  total: z.number().int().nonnegative(),
  list: z.array(MediaSearchResultSchema),
});

export const MediaCollectionEntrySchema = MediaSummarySchema.extend({
  userData: MediaUserDataSchema,
});

export const MediaCollectionResultsSchema = z.object({
  total: z.number().int().nonnegative(),
  list: z.array(MediaCollectionEntrySchema),
});

export type MediaType = z.infer<typeof MediaTypeSchema>;
export type MediaStatus = z.infer<typeof MediaStatusSchema>;
export type MediaUserData = z.infer<typeof MediaUserDataSchema>;
export type MediaSummary = z.infer<typeof MediaSummarySchema>;
export type MediaAddRequest = z.infer<typeof MediaAddRequestSchema>;
export type MediaSearchResult = z.infer<typeof MediaSearchResultSchema>;
export type MediaSearchResults = z.infer<typeof MediaSearchResultsSchema>;
export type MediaCollectionEntry = z.infer<typeof MediaCollectionEntrySchema>;
export type MediaCollectionResults = z.infer<typeof MediaCollectionResultsSchema>;
