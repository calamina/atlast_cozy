import { z } from "zod";
import type { MediaType, SearchResults, WikipediaPageSummary } from "api-contract";
import { decodeHTML } from "entities";

const MEDIA_TYPE_PATTERNS: ReadonlyArray<{ type: MediaType; pattern: RegExp }> = [
  { type: "movie", pattern: /\b(?:film|movie)\b/i },
  {
    type: "series",
    pattern:
      /\b(?:television|tv|web|anime|animated|drama|comedy) series\b|\b(?:television|tv) show\b|\bminiseries\b|\bsitcom\b/i,
  },
  { type: "game", pattern: /\b(?:video|computer|mobile|arcade|role-playing) game\b/i },
  { type: "comic", pattern: /\b(?:comic book|comic strip|manga|graphic novel)\b/i },
  { type: "book", pattern: /\b(?:novel|book|short story collection)\b/i },
];

const WikipediaSearchPageSchema = z.object({
  title: z.string(),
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

const WikipediaSummaryResponseSchema = z.object({
  title: z.string(),
  pageid: z.number().int().positive(),
  description: z.string().optional(),
  extract: z.string(),
  content_urls: z
    .object({
      desktop: z.object({ page: z.url() }),
    })
    .optional(),
  thumbnail: z.object({ source: z.url() }).optional(),
  originalimage: z.object({ source: z.url() }).optional(),
});

const WikipediaPageIdResponseSchema = z.object({
  error: z.object({ code: z.string(), info: z.string() }).optional(),
  query: z
    .object({
      pages: z.record(
        z.string(),
        z.object({ pageid: z.number().int().positive().optional(), title: z.string() }),
      ),
    })
    .optional(),
});

const MEDIA_SUMMARY_CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_MEDIA_SUMMARY_CACHE_ENTRIES = 500;
type MediaSummaryCacheEntry = {
  expiresAt: number;
  value: WikipediaPageSummary;
  titleKeys: Set<string>;
};
const mediaSummaryCache = new Map<number, MediaSummaryCacheEntry>();
const mediaSummaryTitleIndex = new Map<string, number>();
const mediaSummaryRequests = new Map<string, Promise<WikipediaPageSummary | null>>();
const mediaSummaryByPageIdRequests = new Map<number, Promise<WikipediaPageSummary | null>>();
const SEARCH_CACHE_TTL_MS = 60 * 1000;
const MAX_SEARCH_CACHE_ENTRIES = 200;
const searchCache = new Map<string, { expiresAt: number; value: SearchResults }>();
const searchRequests = new Map<string, Promise<SearchResults>>();

export async function searchWikipedia(searchTerm: string): Promise<SearchResults> {
  const cached = searchCache.get(searchTerm);
  if (cached && cached.expiresAt > Date.now()) {
    searchCache.delete(searchTerm);
    searchCache.set(searchTerm, cached);
    return cached.value;
  }
  if (cached) {
    searchCache.delete(searchTerm);
  }

  const pendingRequest = searchRequests.get(searchTerm);
  if (pendingRequest) {
    return pendingRequest;
  }

  const request = fetchWikipediaSearch(searchTerm);
  searchRequests.set(searchTerm, request);

  try {
    const result = await request;
    for (const [key, entry] of searchCache) {
      if (entry.expiresAt <= Date.now()) {
        searchCache.delete(key);
      }
    }
    if (searchCache.size >= MAX_SEARCH_CACHE_ENTRIES) {
      const oldestKey = searchCache.keys().next().value;
      if (oldestKey !== undefined) {
        searchCache.delete(oldestKey);
      }
    }
    searchCache.set(searchTerm, {
      expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
      value: result,
    });
    return result;
  } finally {
    if (searchRequests.get(searchTerm) === request) {
      searchRequests.delete(searchTerm);
    }
  }
}

async function fetchWikipediaSearch(searchTerm: string): Promise<SearchResults> {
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
      .map(({ title, snippet, thumbnail }) => ({
        title,
        snippet: normalizeSnippet(snippet),
        thumbnailUrl: thumbnail?.source,
      })),
  };
}

function removeMediaSummaryFromCache(pageId: number): void {
  const entry = mediaSummaryCache.get(pageId);
  if (!entry) {
    return;
  }

  mediaSummaryCache.delete(pageId);
  for (const titleKey of entry.titleKeys) {
    if (mediaSummaryTitleIndex.get(titleKey) === pageId) {
      mediaSummaryTitleIndex.delete(titleKey);
    }
  }
}

function getCachedMediaSummary(pageId: number): WikipediaPageSummary | null {
  const entry = mediaSummaryCache.get(pageId);
  if (!entry) {
    return null;
  }
  if (entry.expiresAt <= Date.now()) {
    removeMediaSummaryFromCache(pageId);
    return null;
  }

  mediaSummaryCache.delete(pageId);
  mediaSummaryCache.set(pageId, entry);
  return entry.value;
}

function cacheMediaSummary(summary: WikipediaPageSummary, requestedTitle: string): void {
  removeMediaSummaryFromCache(summary.pageid);

  const titleKeys = new Set([requestedTitle, summary.title]);
  const entry: MediaSummaryCacheEntry = {
    expiresAt: Date.now() + MEDIA_SUMMARY_CACHE_TTL_MS,
    value: summary,
    titleKeys,
  };
  mediaSummaryCache.set(summary.pageid, entry);
  for (const titleKey of titleKeys) {
    mediaSummaryTitleIndex.set(titleKey, summary.pageid);
  }

  for (const [pageId, cached] of mediaSummaryCache) {
    if (cached.expiresAt <= Date.now()) {
      removeMediaSummaryFromCache(pageId);
    }
  }
  while (mediaSummaryCache.size > MAX_MEDIA_SUMMARY_CACHE_ENTRIES) {
    const oldestPageId = mediaSummaryCache.keys().next().value;
    if (oldestPageId === undefined) {
      break;
    }
    removeMediaSummaryFromCache(oldestPageId);
  }
}

export async function getWikipediaPageSummary(title: string): Promise<WikipediaPageSummary | null> {
  const cachedPageId = mediaSummaryTitleIndex.get(title);
  if (cachedPageId !== undefined) {
    const cached = getCachedMediaSummary(cachedPageId);
    if (cached) {
      return cached;
    }
  }

  const pendingRequest = mediaSummaryRequests.get(title);
  if (pendingRequest) {
    return pendingRequest;
  }

  const request = fetchWikipediaPageSummary(title);
  mediaSummaryRequests.set(title, request);

  try {
    const result = await request;
    if (result) {
      cacheMediaSummary(result, title);
    }
    return result;
  } finally {
    if (mediaSummaryRequests.get(title) === request) {
      mediaSummaryRequests.delete(title);
    }
  }
}

export async function getWikipediaPageSummaryByPageId(
  pageId: number,
): Promise<WikipediaPageSummary | null> {
  const cached = getCachedMediaSummary(pageId);
  if (cached) {
    return cached;
  }

  const pendingRequest = mediaSummaryByPageIdRequests.get(pageId);
  if (pendingRequest) {
    return pendingRequest;
  }

  const request = fetchWikipediaPageSummaryByPageId(pageId);
  mediaSummaryByPageIdRequests.set(pageId, request);

  try {
    const result = await request;
    return result;
  } finally {
    if (mediaSummaryByPageIdRequests.get(pageId) === request) {
      mediaSummaryByPageIdRequests.delete(pageId);
    }
  }
}

async function fetchWikipediaPageSummary(title: string): Promise<WikipediaPageSummary | null> {
  const summary = await fetchWikipediaSummary(title);
  if (!summary) {
    return null;
  }
  return toWikipediaPageSummary(summary);
}

async function fetchWikipediaPageSummaryByPageId(
  pageId: number,
): Promise<WikipediaPageSummary | null> {
  const title = await fetchWikipediaPageTitleById(pageId);
  if (!title) {
    return null;
  }

  const summary = await getWikipediaPageSummary(title);
  if (summary && summary.pageid !== pageId) {
    throw new Error("Wikipedia returned a different page ID than requested.");
  }
  return summary;
}

async function fetchWikipediaPageTitleById(pageId: number): Promise<string | null> {
  const params = new URLSearchParams({
    action: "query",
    prop: "info",
    pageids: String(pageId),
    format: "json",
  });
  const response = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`, {
    headers: {
      "User-Agent": "Atlast/1.0 (Wikipedia page lookup feature)",
    },
  });

  if (!response.ok) {
    throw new Error(`Wikipedia API returned HTTP ${response.status}.`);
  }

  const payload: unknown = await response.json();
  const parsed = WikipediaPageIdResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error("Wikipedia page lookup response had an invalid shape.", {
      cause: parsed.error,
    });
  }
  if (parsed.data.error) {
    throw new Error(`Wikipedia API error ${parsed.data.error.code}: ${parsed.data.error.info}`);
  }

  const page = Object.values(parsed.data.query?.pages ?? {}).find(
    (candidate) => candidate.pageid === pageId,
  );
  return page?.title ?? null;
}

function toWikipediaPageSummary(
  summary: z.infer<typeof WikipediaSummaryResponseSchema>,
): WikipediaPageSummary {
  return {
    title: summary.title,
    pageid: summary.pageid,
    url: summary.content_urls?.desktop.page,
    description: summary.description,
    extract: summary.extract,
    thumbnailUrl: summary.thumbnail?.source ?? summary.originalimage?.source,
    type: getMediaTypeFromSummary(summary.description, summary.extract),
  };
}

async function fetchWikipediaSummary(
  title: string,
): Promise<z.infer<typeof WikipediaSummaryResponseSchema> | null> {
  const summaryPath = encodeURIComponent(title.replaceAll(" ", "_"));
  const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${summaryPath}`, {
    headers: {
      "User-Agent": "Atlast/1.0 (Wikipedia summary feature)",
    },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Wikipedia REST API returned HTTP ${response.status}.`);
  }

  const payload: unknown = await response.json();
  const parsed = WikipediaSummaryResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error("Wikipedia REST API response had an invalid shape.", {
      cause: parsed.error,
    });
  }

  return parsed.data;
}

function getMediaTypeFromSummary(
  description: string | undefined,
  extract: string,
): MediaType | undefined {
  const text = description || extract.slice(0, 300);
  const match = MEDIA_TYPE_PATTERNS.find(({ pattern }) => pattern.test(text));
  return match?.type;
}

function normalizeSnippet(snippet: string): string {
  const description = decodeHTML(snippet.replaceAll(/<[^>]*>/g, ""))
    .replaceAll(/\s+/g, " ")
    .trim();

  return `${description}...`;
}
