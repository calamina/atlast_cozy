import { API_PATHS, MediaSearchResultsSchema, MediaSummarySchema } from "api-contract";
import type { MediaSearchResults, MediaSummary } from "api-contract";
import { API_BASE_URL, getRequestError } from "../utils/http";

export async function searchMedia(
  searchTerm: string,
  signal?: AbortSignal,
): Promise<MediaSearchResults> {
  const params = new URLSearchParams({ q: searchTerm });
  const response = await fetch(`${API_BASE_URL}${API_PATHS.ROOT}${API_PATHS.SEARCH}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw await getRequestError(response, "Search");
  }

  const payload: unknown = await response.json();
  return MediaSearchResultsSchema.parse(payload);
}

export async function getMediaSummary(
  title: string,
  signal?: AbortSignal,
): Promise<MediaSummary> {
  const params = new URLSearchParams({ title });
  const response = await fetch(`${API_BASE_URL}${API_PATHS.ROOT}${API_PATHS.MEDIA}?${params.toString()}`, { signal });

  if (!response.ok) {
    throw await getRequestError(response, "Media");
  }

  const payload: unknown = await response.json();
  return MediaSummarySchema.parse(payload);
}

