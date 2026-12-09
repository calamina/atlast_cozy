import { z } from "zod";
import type { SearchResults } from "api-contract";

const WikipediaSearchPageSchema = z.object({
  title: z.string(),
  pageid: z.number().int(),
  index: z.number().int(),
  snippet: z.string(),
  thumbnail: z.object({ source: z.url() }).optional(),
});

const WikipediaSearchResponseSchema = z.object({
  error: z.object({ code: z.string(), info: z.string() }).optional(),
  query: z
    .object({
      searchinfo: z.object({ totalhits: z.number().int().nonnegative() }),
      pages: z.record(z.string(), WikipediaSearchPageSchema).optional(),
    })
    .optional(),
});

export async function searchWikipedia(searchTerm: string): Promise<SearchResults> {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: searchTerm,
    gsrnamespace: "0",
    gsrlimit: "20",
    gsrinfo: "totalhits",
    gsrprop: "snippet",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: "320",
    format: "json",
  });

  const response = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`, {
    headers: {
      "User-Agent": "Atlast/1.0 (Wikipedia search feature)",
    },
  });

  if (!response.ok) {
    throw new Error(`Wikipedia API returned HTTP ${response.status}.`);
  }

  const payload: unknown = await response.json();
  const parsed = WikipediaSearchResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error("Wikipedia API response had an invalid shape.", { cause: parsed.error });
  }

  const results = parsed.data;

  if (results.error) {
    throw new Error(`Wikipedia API error ${results.error.code}: ${results.error.info}`);
  }

  if (!results.query) {
    throw new Error("Wikipedia API response did not contain query results.");
  }

  return {
    total: results.query.searchinfo.totalhits,
    list: Object.values(results.query.pages ?? {})
      .sort((a, b) => a.index - b.index)
      .map(({ title, pageid, snippet, thumbnail }) => ({
        title,
        pageid,
        snippet,
        thumbnailUrl: thumbnail?.source,
      })),
  };
}
