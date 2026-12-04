import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const mediaTable = sqliteTable("media_table", {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
});
