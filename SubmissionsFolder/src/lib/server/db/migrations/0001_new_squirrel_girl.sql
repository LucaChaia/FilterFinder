CREATE TABLE `certification_claims` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`certification_id` integer NOT NULL,
	`contaminant_id` integer NOT NULL,
	`claim` text NOT NULL,
	FOREIGN KEY (`certification_id`) REFERENCES `certifications`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`contaminant_id`) REFERENCES `contaminants`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `certification_contaminant_idx` ON `certification_claims` (`certification_id`,`contaminant_id`);--> statement-breakpoint
CREATE INDEX `claims_contaminant_idx` ON `certification_claims` (`contaminant_id`);--> statement-breakpoint
CREATE TABLE `certifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`product_id` integer NOT NULL,
	`certifier` text NOT NULL,
	`standard` text NOT NULL,
	`certification_url` text,
	`source_checked_at` integer,
	`source_type` text NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `certifications_product_idx` ON `certifications` (`product_id`);--> statement-breakpoint
CREATE TABLE `contaminants` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `contaminants_slug_unique` ON `contaminants` (`slug`);--> statement-breakpoint
CREATE TABLE `products` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`manufacturer` text NOT NULL,
	`brand` text,
	`model` text NOT NULL,
	`type` text,
	`configuration` text,
	`reverse_osmosis` integer,
	`capacity_gallons` real,
	`flow_rate_gpm` real,
	`purchase_url` text
);
