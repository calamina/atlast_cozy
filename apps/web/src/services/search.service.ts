import { MediaSearchResultsSchema } from "api-contract";
import type { MediaSearchResults } from "api-contract";
import { getMediaCollection } from "./media.service";
import { searchMedia } from "./wikipedia.service";

export async function searchMediaCollectionAndWikipedia(
  searchTerm: string,
  signal?: AbortSignal,
): Promise<MediaSearchResults> {
  const collection = await getMediaCollection({ signal });
  const wikipedia = await searchMedia(searchTerm, signal);
  const normalizedSearchTerm = normalizeTitle(searchTerm);
  const matchingCollectionEntries = collection.list.filter((entry) =>
    [entry.title, entry.description, entry.extract]
      .filter((value): value is string => !!value)
      .some((value) => normalizeTitle(value).includes(normalizedSearchTerm)),
  );
  const collectionTitles = new Set(
    matchingCollectionEntries.map((entry) => normalizeTitle(entry.title)),
  );
  const list = [
    ...matchingCollectionEntries.map((entry) => ({
      title: entry.title,
      snippet: entry.description ?? entry.extract,
      thumbnailUrl: entry.thumbnailUrl,
    })),
    ...wikipedia.list.filter((entry) => !collectionTitles.has(normalizeTitle(entry.title))),
  ];

  return MediaSearchResultsSchema.parse({ total: list.length, list });
}

function normalizeTitle(title: string): string {
  return title.replaceAll("_", " ").trim().toLowerCase();
}
