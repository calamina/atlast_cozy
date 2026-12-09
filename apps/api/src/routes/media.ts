import { Hono } from "hono";
import { ApiErrorSchema, WikipediaPageSummarySchema } from "api-contract";
import { getWikipediaPageSummary } from "../services/wikipedia.js";

const MEDIA_ERRORS = {
  INVALID_TITLE: {
    message: "A non-empty Wikipedia title is required.",
    code: "INVALID_WIKIPEDIA_PAGE",
  },
  NOT_FOUND: {
    message: "The requested Wikipedia page was not found.",
    code: "WIKIPEDIA_PAGE_NOT_FOUND",
  },
  UNAVAILABLE: {
    message: "Wikipedia page details are temporarily unavailable.",
    code: "WIKIPEDIA_PAGE_UNAVAILABLE",
  },
} as const;

export const mediaRoutes = new Hono();

mediaRoutes.get("/media", async (c) => {
  const title = c.req.query("title")?.trim();

  if (!title) {
    return c.json(ApiErrorSchema.parse(MEDIA_ERRORS.INVALID_TITLE), 400);
  }

  try {
    const page = await getWikipediaPageSummary(title);

    if (!page) {
      return c.json(ApiErrorSchema.parse(MEDIA_ERRORS.NOT_FOUND), 404);
    }

    return c.json(WikipediaPageSummarySchema.parse(page));
  } catch (error) {
    console.error("Failed to fetch Wikipedia page details.", error);
    return c.json(ApiErrorSchema.parse(MEDIA_ERRORS.UNAVAILABLE), 502);
  }
});
