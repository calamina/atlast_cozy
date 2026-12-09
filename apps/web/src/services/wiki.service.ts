import { SearchResultsSchema, WikipediaPageSummarySchema } from "api-contract";
import type { SearchResults, WikipediaPageSummary } from "api-contract";
import { API_BASE_URL, getRequestError } from "../utils/http";

export async function searchWikipedia(
  searchTerm: string,
  signal?: AbortSignal,
): Promise<SearchResults> {
  const params = new URLSearchParams({ q: searchTerm });
  const response = await fetch(`${API_BASE_URL}/api/search?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw await getRequestError(response, "Search");
  }

  const payload: unknown = await response.json();
  return SearchResultsSchema.parse(payload);
}

export async function getMedia(title: string, signal?: AbortSignal): Promise<WikipediaPageSummary> {
  const params = new URLSearchParams({ title });
  const response = await fetch(`${API_BASE_URL}/api/media?${params.toString()}`, { signal });

  if (!response.ok) {
    throw await getRequestError(response, "Media");
  }

  const payload: unknown = await response.json();
  return WikipediaPageSummarySchema.parse(payload);
}
