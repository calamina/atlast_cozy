import { ApiErrorSchema, SearchResultsSchema } from "api-contract";
import type { SearchResults } from "api-contract";

export async function searchWikipedia(
  searchTerm: string,
  signal?: AbortSignal,
): Promise<SearchResults> {
  const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
  const params = new URLSearchParams({ q: searchTerm });
  const response = await fetch(`${baseURL.replace(/\/$/, "")}/api/search?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    const payload: unknown = await response.json();
    const error = ApiErrorSchema.safeParse(payload);
    if (error.success) {
      throw new Error(error.data.message, { cause: error.data.code });
    }

    throw new Error(`Search request failed (HTTP ${response.status}).`);
  }

  const payload: unknown = await response.json();
  return SearchResultsSchema.parse(payload);
}
