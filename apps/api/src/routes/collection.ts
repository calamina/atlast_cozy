import { Hono } from "hono";
import { ApiErrorSchema, MediaCollectionEntrySchema } from "api-contract";
import { API_PATHS, AUTH_KEY } from "../constants.js";
import { getMediaCollection } from "../services/media-collection.js";

const COLLECTION_ERRORS = {
  UNAVAILABLE: {
    message: "Your collection is temporarily unavailable.",
    code: "COLLECTION_UNAVAILABLE",
  },
} as const;

export const collectionRoutes = new Hono();

collectionRoutes.get(`${API_PATHS.COLLECTION}/:title`, async (c) => {
  const title = c.req.param("title")?.trim();

  try {
    const collection = await getMediaCollection(c.get(AUTH_KEY).user.id, title);
    const entry = collection.list[0];

    if (!entry) {
      return c.json(ApiErrorSchema.parse({
        message: "The media is not in your collection.",
        code: "MEDIA_NOT_IN_COLLECTION",
      }), 404);
    }

    return c.json(MediaCollectionEntrySchema.parse(entry));
  } catch (error) {
    console.error("Failed to fetch a collection media entry.", error);
    return c.json(ApiErrorSchema.parse(COLLECTION_ERRORS.UNAVAILABLE), 500);
  }
});

collectionRoutes.get(API_PATHS.COLLECTION, async (c) => {
  try {
    const collection = await getMediaCollection(
      c.get(AUTH_KEY).user.id,
      c.req.query("title"),
    );
    c.header("Cache-Control", "private, no-store");
    return c.json(collection);
  } catch (error) {
    console.error("Failed to fetch the user's collection.", error);
    return c.json(ApiErrorSchema.parse(COLLECTION_ERRORS.UNAVAILABLE), 500);
  }
});
