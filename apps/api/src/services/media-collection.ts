import { eq } from "drizzle-orm";
import type { AddMediaRequest, WikipediaPageSummary } from "api-contract";
import { db } from "../db.js";
import { mediaTable, userMediaTable } from "../db/schema.js";
import { getWikipediaPageSummaryByPageId } from "./wikipedia.js";

export type AddMediaToCollectionResult =
  | "created"
  | "already-in-collection"
  | "not-found"
  | "wikipedia-unavailable";

export async function addMediaToCollection(
  userId: string,
  { wikipediaPageId, userData }: AddMediaRequest,
): Promise<AddMediaToCollectionResult> {
  const existingMedia = await db
    .select({ id: mediaTable.id })
    .from(mediaTable)
    .where(eq(mediaTable.wikipediaPageId, wikipediaPageId))
    .limit(1);

  let pageSummary: WikipediaPageSummary | null = null;
  if (!existingMedia.length) {
    try {
      pageSummary = await getWikipediaPageSummaryByPageId(wikipediaPageId);
    } catch (error) {
      console.error("Failed to fetch Wikipedia details for a media add request.", error);
      return "wikipedia-unavailable";
    }

    if (!pageSummary) {
      return "not-found";
    }
  }

  return db.transaction(async (transaction) => {
    if (pageSummary) {
      await transaction
        .insert(mediaTable)
        .values({
          name: pageSummary.title,
          slug: pageSummary.title.replaceAll(" ", "_"),
          wikipediaPageId: pageSummary.pageid,
          url: pageSummary.url ?? null,
          description: pageSummary.description ?? null,
          extract: pageSummary.extract,
          thumbnailUrl: pageSummary.thumbnailUrl ?? null,
          type: pageSummary.type ?? null,
        })
        .onConflictDoNothing({ target: mediaTable.wikipediaPageId });
    }

    const media = await transaction
      .select({ id: mediaTable.id })
      .from(mediaTable)
      .where(eq(mediaTable.wikipediaPageId, wikipediaPageId))
      .limit(1);

    if (!media[0]) {
      throw new Error("The global media row was not available after insertion.");
    }

    const userMedia = await transaction
      .insert(userMediaTable)
      .values({
        userId,
        mediaId: media[0].id,
        favorite: userData.favorite,
        status: userData.status,
        type: userData.type ?? null,
        rating: userData.rating ?? null,
        note: userData.note ?? null,
        tags: JSON.stringify(userData.tags),
      })
      .onConflictDoNothing({
        target: [userMediaTable.userId, userMediaTable.mediaId],
      })
      .returning({ userId: userMediaTable.userId });

    return userMedia.length > 0 ? "created" : "already-in-collection";
  });
}
