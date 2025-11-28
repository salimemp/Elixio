CREATE TABLE `creatorInsights` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`insightType` enum('revenue_optimization','product_recommendation','pricing_suggestion','churn_warning','growth_opportunity','audience_insight') NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`actionItems` text,
	`priority` enum('low','medium','high','critical') NOT NULL DEFAULT 'medium',
	`estimatedImpact` text,
	`acknowledged` boolean NOT NULL DEFAULT false,
	`acknowledgedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	CONSTRAINT `creatorInsights_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `creatorMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`totalProducts` int NOT NULL DEFAULT 0,
	`totalFollowers` int NOT NULL DEFAULT 0,
	`avgProductRating` decimal(3,2) DEFAULT 0,
	`totalRevenue` int NOT NULL DEFAULT 0,
	`totalSales` int NOT NULL DEFAULT 0,
	`predictedRevenue` int NOT NULL DEFAULT 0,
	`predictedEngagement` int NOT NULL DEFAULT 0,
	`growthRate` decimal(5,2) DEFAULT 0,
	`churnRisk` decimal(3,2) DEFAULT 0,
	`topProduct` int,
	`topCategory` int,
	`conversionRate` decimal(5,2) DEFAULT 0,
	`avgOrderValue` int NOT NULL DEFAULT 0,
	`calculatedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `creatorMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flaggedContent` (
	`id` int AUTO_INCREMENT NOT NULL,
	`contentId` varchar(255) NOT NULL,
	`contentType` enum('review','comment','message','forum_post') NOT NULL,
	`userId` int NOT NULL,
	`text` text NOT NULL,
	`moderationAction` enum('APPROVE','REJECT','FLAG') NOT NULL,
	`confidence` decimal(3,2) NOT NULL,
	`hateSpeechScore` decimal(3,2) DEFAULT 0,
	`toxicityScore` decimal(3,2) DEFAULT 0,
	`spamScore` decimal(3,2) DEFAULT 0,
	`reviewedBy` int,
	`adminAction` enum('APPROVED','REJECTED','PENDING') NOT NULL DEFAULT 'PENDING',
	`adminNotes` text,
	`flaggedAt` timestamp NOT NULL DEFAULT (now()),
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `flaggedContent_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recommendationLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`productId` int NOT NULL,
	`recommendationType` enum('collaborative','content_based','hybrid','trending','personalized') NOT NULL,
	`score` decimal(5,4) NOT NULL,
	`viewed` boolean NOT NULL DEFAULT false,
	`clicked` boolean NOT NULL DEFAULT false,
	`purchased` boolean NOT NULL DEFAULT false,
	`impressionAt` timestamp NOT NULL DEFAULT (now()),
	`clickedAt` timestamp,
	`purchasedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `recommendationLogs_id` PRIMARY KEY(`id`)
);
