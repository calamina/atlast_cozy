import { Hono } from "hono";
import { ApiErrorSchema, SearchResultsSchema } from "api-contract";
import { searchWikipedia } from "../services/wikipedia.js";

export const searchRoutes = new Hono();

searchRoutes.get("/search", async (c) => {
  const searchTerm = c.req.query("q")?.trim();

  if (!searchTerm) {
    return c.json(
      ApiErrorSchema.parse({
        message: "A non-empty q query parameter is required.",
        code: "INVALID_SEARCH_QUERY",
      }),
      400,
    );
  }

  try {
    const results = await searchWikipedia(searchTerm);
    return c.json(SearchResultsSchema.parse(results));
  } catch (error) {
    console.error("Failed to fetch Wikipedia search results.", error);
    return c.json(
      ApiErrorSchema.parse({
        message: "Wikipedia search is temporarily unavailable.",
        code: "WIKIPEDIA_SEARCH_UNAVAILABLE",
      }),
      502,
    );
  }
});
