ALTER TABLE `projects` ADD `revision` text;--> statement-breakpoint
CREATE UNIQUE INDEX `projects_projectId_unique` ON `projects` (`projectId`);