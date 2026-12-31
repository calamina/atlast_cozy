CREATE TABLE `user_media_table` (
	`user_id` text NOT NULL,
	`media_id` integer NOT NULL,
	`favorite` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'completed' NOT NULL,
	`type` text,
	`rating` integer,
	`note` text,
	`tags` text DEFAULT '[]' NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	CONSTRAINT `user_media_table_pk` PRIMARY KEY(`user_id`, `media_id`),
	CONSTRAINT `fk_user_media_table_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_user_media_table_media_id_media_table_id_fk` FOREIGN KEY (`media_id`) REFERENCES `media_table`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_media_table` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`wikipedia_page_id` integer UNIQUE,
	`url` text,
	`description` text,
	`extract` text,
	`thumbnail_url` text,
	`type` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_media_table`(`id`, `name`) SELECT `id`, `name` FROM `media_table`;--> statement-breakpoint
DROP TABLE `media_table`;--> statement-breakpoint
ALTER TABLE `__new_media_table` RENAME TO `media_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;