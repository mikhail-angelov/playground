ALTER TABLE `projects` ADD `publication_digest` text;--> statement-breakpoint
UPDATE users SET telegram = CASE WHEN ltrim(trim(telegram), '@') = '' THEN NULL
  ELSE '@' || lower(ltrim(trim(telegram), '@')) END WHERE telegram IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `users_telegram_unique` ON `users` (`telegram`);