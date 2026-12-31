PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_media_table` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`slug` text UNIQUE,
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
INSERT INTO `__new_media_table`(`id`, `name`, `wikipedia_page_id`, `url`, `description`, `extract`, `thumbnail_url`, `type`, `created_at`, `updated_at`) SELECT `id`, `name`, `wikipedia_page_id`, `url`, `description`, `extract`, `thumbnail_url`, `type`, `created_at`, `updated_at` FROM `media_table`;--> statement-breakpoint
DROP TABLE `media_table`;--> statement-breakpoint
ALTER TABLE `__new_media_table` RENAME TO `media_table`;--> statement-breakpoint
UPDATE `media_table` SET `slug` = replace(`name`, ' ', '_') WHERE `wikipedia_page_id` IS NOT NULL;--> statement-breakpoint
PRAGMA foreign_keys=ON;