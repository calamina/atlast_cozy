import { and, eq, sql } from "drizzle-orm";
import { MediaCollectionResultsSchema, MediaUserDataSchema } from "api-contract";
import type { MediaAddRequest, MediaCollectionResults, MediaSummary } from "api-contract";
import { db } from "../db.js";
import { mediaTable, userMediaTable } from "../db/schema.js";
import { getMediaSummaryByPageId } from "./wikipedia.js";

export async function getMediaCollection(userId: string, title?: string): Promise<MediaCollectionResults> {
  const rows = await db
    .select({
      title: mediaTable.name,
      pageid: mediaTable.wikipediaPageId,
      url: mediaTable.url,
      description: mediaTable.description,
      extract: mediaTable.extract,
      thumbnailUrl: mediaTable.thumbnailUrl,
      mediaType: mediaTable.type,
      favorite: userMediaTable.favorite,
      status: userMediaTable.status,
      userType: userMediaTable.type,
      rating: userMediaTable.rating,
      note: userMediaTable.note,
      tags: userMediaTable.tags,
    })
    .from(userMediaTable)
    .innerJoin(mediaTable, eq(userMediaTable.mediaId, mediaTable.id))
    .where(
      and(
        eq(userMediaTable.userId, userId),
        title
          ? sql<boolean>`lower(trim(${mediaTable.name})) = ${title.replaceAll("_", " ").trim().toLowerCase()}`
          : undefined,
      ),
    );

  const list = rows.map((row) => {
    if (row.pageid === null || row.extract === null) {
      throw new Error(`Collection media "${row.title}" is missing its Wikipedia page details.`);
    }

    let tags: unknown;
    try {
      tags = JSON.parse(row.tags);
    } catch (error) {
      throw new Error(`Collection media "${row.title}" has invalid user tags.`, { cause: error });
    }

    return {
      title: row.title,
      pageid: row.pageid,
      url: row.url ?? undefined,
      description: row.description ?? undefined,
      extract: row.extract,
      thumbnailUrl: row.thumbnailUrl ?? undefined,
      type: row.mediaType ?? undefined,
      userData: MediaUserDataSchema.parse({
        favorite: row.favorite,
        status: row.status,
        type: row.userType ?? undefined,
        rating: row.rating ?? undefined,
        note: row.note ?? undefined,
        tags,
      }),
    };
  });

  return MediaCollectionResultsSchema.parse({ total: list.length, list });
}

export type MediaAddToCollectionResult =
  | "created"
  | "already-in-collection"
  | "not-found"
  | "wikipedia-unavailable";

export async function addMediaToCollection(
  userId: string,
  { wikipediaPageId, userData }: MediaAddRequest,
): Promise<MediaAddToCollectionResult> {
  const existingMedia = await db
    .select({ id: mediaTable.id })
    .from(mediaTable)
    .where(eq(mediaTable.wikipediaPageId, wikipediaPageId))
    .limit(1);

  let pageSummary: MediaSummary | null = null;
  if (!existingMedia.length) {
    try {
      pageSummary = await getMediaSummaryByPageId(wikipediaPageId);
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
