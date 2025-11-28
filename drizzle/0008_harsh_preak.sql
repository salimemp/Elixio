CREATE TABLE `batchModerationActions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`adminId` int NOT NULL,
	`action` enum('APPROVE','REJECT') NOT NULL,
	`contentIds` text NOT NULL,
	`totalItems` int NOT NULL,
	`processedItems` int NOT NULL DEFAULT 0,
	`status` enum('PENDING','PROCESSING','COMPLETED','FAILED') NOT NULL DEFAULT 'PENDING',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	CONSTRAINT `batchModerationActions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emailNotifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`type` enum('weekly_summary','churn_alert','insight_alert','performance_update') NOT NULL,
	`subject` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`sent` boolean NOT NULL DEFAULT false,
	`opened` boolean NOT NULL DEFAULT false,
	`clicked` boolean NOT NULL DEFAULT false,
	`scheduledFor` timestamp,
	`sentAt` timestamp,
	`openedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `emailNotifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recommendationFeedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`productId` int NOT NULL,
	`recommendationLogId` int NOT NULL,
	`helpful` boolean NOT NULL,
	`relevance` int,
	`comment` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `recommendationFeedback_id` PRIMARY KEY(`id`)
);
