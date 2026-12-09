import { Hono } from "hono";
import { ApiErrorSchema, SearchResultsSchema } from "api-contract";
import { searchWikipedia } from "../services/wikipedia.js";

const SEARCH_ERRORS = {
  INVALID_QUERY: {
    message: "A non-empty q query parameter is required.",
    code: "INVALID_SEARCH_QUERY",
  },
  UNAVAILABLE: {
    message: "Wikipedia search is temporarily unavailable.",
    code: "WIKIPEDIA_SEARCH_UNAVAILABLE",
  },
} as const;

export const searchRoutes = new Hono();

searchRoutes.get("/search", async (c) => {
  const searchTerm = c.req.query("q")?.trim();

  if (!searchTerm) {
    return c.json(ApiErrorSchema.parse(SEARCH_ERRORS.INVALID_QUERY), 400);
  }

  try {
    const results = await searchWikipedia(searchTerm);
    const validatedResults = SearchResultsSchema.parse(results);
    c.header("Cache-Control", "public, max-age=60, s-maxage=300, stale-while-revalidate=60");
    return c.json(validatedResults);
  } catch (error) {
    console.error("Failed to fetch Wikipedia search results.", error);
    return c.json(ApiErrorSchema.parse(SEARCH_ERRORS.UNAVAILABLE), 502);
  }
});
