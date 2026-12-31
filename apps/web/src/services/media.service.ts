import {
  MediaAddRequestSchema,
  API_PATHS,
  MediaCollectionEntrySchema,
  MediaCollectionResultsSchema,
} from "api-contract";
import type { MediaCollectionEntry, MediaCollectionResults, MediaUserData } from "api-contract";
import { API_BASE_URL, getRequestError } from "../utils/http";

export async function getMediaCollection(options: {
  title?: string;
  signal?: AbortSignal;
} = {}): Promise<MediaCollectionResults> {
  const params = new URLSearchParams();
  if (options.title) {
    params.set("title", options.title);
  }

  const query = params.size ? `?${params.toString()}` : "";
  const response = await fetch(`${API_BASE_URL}${API_PATHS.ROOT}${API_PATHS.COLLECTION}${query}`, {
    credentials: "include",
    signal: options.signal,
  });

  if (!response.ok) {
    throw await getRequestError(response, "Collection");
  }

  const payload: unknown = await response.json();
  return MediaCollectionResultsSchema.parse(payload);
}

export async function getMediaCollectionEntry(
  title: string,
  signal?: AbortSignal,
): Promise<MediaCollectionEntry | undefined> {
  const encodedTitle = encodeURIComponent(title.replaceAll(" ", "_"));
  const response = await fetch(
    `${API_BASE_URL}${API_PATHS.ROOT}${API_PATHS.COLLECTION}/${encodedTitle}`,
    { credentials: "include", signal },
  );

  if (response.status === 404) {
    return undefined;
  }
  if (!response.ok) {
    throw await getRequestError(response, "Collection media");
  }

  const payload: unknown = await response.json();
  return MediaCollectionEntrySchema.parse(payload);
}

export async function addMediaToCollection(wikipediaPageId: number, userData: MediaUserData): Promise<void> {
  const parsedRequest = MediaAddRequestSchema.safeParse({ wikipediaPageId, userData });
  if (!parsedRequest.success) {
    throw new Error(parsedRequest.error.issues.map((issue) => issue.message).join(" "));
  }

  const response = await fetch(`${API_BASE_URL}${API_PATHS.ROOT}${API_PATHS.MEDIA}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsedRequest.data),
  });

  if (!response.ok) {
    throw await getRequestError(response, "Add media");
  }
}
