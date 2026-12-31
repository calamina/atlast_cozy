import { sql } from "drizzle-orm";
import { int, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema.js";

export const mediaTable = sqliteTable("media_table", {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  slug: text().unique(),
  wikipediaPageId: int("wikipedia_page_id").unique(),
  url: text(),
  description: text(),
  extract: text(),
  thumbnailUrl: text("thumbnail_url"),
  type: text(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
});

export const userMediaTable = sqliteTable(
  "user_media_table",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    mediaId: int("media_id")
      .notNull()
      .references(() => mediaTable.id, { onDelete: "cascade" }),
    favorite: integer("favorite", { mode: "boolean" }).notNull().default(false),
    status: text().notNull().default("completed"),
    type: text(),
    rating: int(),
    note: text(),
    tags: text().notNull().default("[]"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.mediaId] })],
);
