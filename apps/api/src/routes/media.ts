import { Hono } from "hono";
import { AddMediaRequestSchema, ApiErrorSchema, WikipediaPageSummarySchema } from "api-contract";
import { auth } from "../services/auth.js";
import { addMediaToCollection } from "../services/media-collection.js";
import { getWikipediaPageSummary } from "../services/wikipedia.js";

const GET_MEDIA_ERRORS = {
  INVALID_TITLE: {
    message: "A non-empty Wikipedia title is required.",
    code: "INVALID_WIKIPEDIA_PAGE",
  },
  NOT_FOUND: {
    message: "The requested Wikipedia page was not found.",
    code: "WIKIPEDIA_PAGE_NOT_FOUND",
  },
  UNAVAILABLE: {
    message: "Wikipedia page details are temporarily unavailable.",
    code: "WIKIPEDIA_PAGE_UNAVAILABLE",
  },
} as const;

export const mediaRoutes = new Hono();

const ADD_MEDIA_ERRORS = {
  UNAUTHORIZED: {
    message: "You must be signed in to add media to your collection.",
    code: "AUTHENTICATION_REQUIRED",
  },
  SESSION_UNAVAILABLE: {
    message: "Authentication is temporarily unavailable.",
    code: "AUTHENTICATION_UNAVAILABLE",
  },
  INVALID_JSON: {
    message: "The request body must be valid JSON.",
    code: "INVALID_JSON",
  },
  INVALID_REQUEST: {
    message: "The media request has invalid fields.",
    code: "INVALID_MEDIA_REQUEST",
  },
  NOT_FOUND: {
    message: "The requested Wikipedia page was not found.",
    code: "WIKIPEDIA_PAGE_NOT_FOUND",
  },
  UNAVAILABLE: {
    message: "Wikipedia page details are temporarily unavailable.",
    code: "WIKIPEDIA_PAGE_UNAVAILABLE",
  },
  ALREADY_IN_COLLECTION: {
    message: "This media is already in your collection.",
    code: "MEDIA_ALREADY_IN_COLLECTION",
  },
  SAVE_FAILED: {
    message: "Media could not be added to your collection.",
    code: "MEDIA_SAVE_FAILED",
  },
} as const;

mediaRoutes.get("/media", async (c) => {
  const title = c.req.query("title")?.trim();

  if (!title) {
    return c.json(ApiErrorSchema.parse(GET_MEDIA_ERRORS.INVALID_TITLE), 400);
  }

  try {
    const page = await getWikipediaPageSummary(title);

    if (!page) {
      return c.json(ApiErrorSchema.parse(GET_MEDIA_ERRORS.NOT_FOUND), 404);
    }

    return c.json(WikipediaPageSummarySchema.parse(page));
  } catch (error) {
    console.error("Failed to fetch Wikipedia page details.", error);
    return c.json(ApiErrorSchema.parse(GET_MEDIA_ERRORS.UNAVAILABLE), 502);
  }
});

mediaRoutes.post("/media", async (c) => {
  let session;
  try {
    session = await auth.api.getSession({ headers: c.req.raw.headers });
  } catch (error) {
    console.error("Failed to check the session for a media add request.", error);
    return c.json(ApiErrorSchema.parse(ADD_MEDIA_ERRORS.SESSION_UNAVAILABLE), 503);
  }

  if (!session) {
    return c.json(ApiErrorSchema.parse(ADD_MEDIA_ERRORS.UNAUTHORIZED), 401);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(ApiErrorSchema.parse(ADD_MEDIA_ERRORS.INVALID_JSON), 400);
  }

  const parsedRequest = AddMediaRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return c.json(ApiErrorSchema.parse(ADD_MEDIA_ERRORS.INVALID_REQUEST), 400);
  }

  try {
    const result = await addMediaToCollection(session.user.id, parsedRequest.data);

    if (result === "already-in-collection") {
      return c.json(ApiErrorSchema.parse(ADD_MEDIA_ERRORS.ALREADY_IN_COLLECTION), 409);
    }
    if (result === "not-found") {
      return c.json(ApiErrorSchema.parse(ADD_MEDIA_ERRORS.NOT_FOUND), 404);
    }
    if (result === "wikipedia-unavailable") {
      return c.json(ApiErrorSchema.parse(ADD_MEDIA_ERRORS.UNAVAILABLE), 502);
    }

    return c.body(null, 201);
  } catch (error) {
    console.error("Failed to save global media and user collection data.", error);
    return c.json(ApiErrorSchema.parse(ADD_MEDIA_ERRORS.SAVE_FAILED), 500);
  }
});
