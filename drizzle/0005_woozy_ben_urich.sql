CREATE TABLE `documentAcceptances` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`documentId` int NOT NULL,
	`documentType` enum('terms_of_use','privacy_policy','cookie_policy') NOT NULL,
	`version` varchar(20) NOT NULL,
	`ipAddress` varchar(45),
	`userAgent` text,
	`acceptedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `documentAcceptances_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `legalDocuments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('terms_of_use','privacy_policy','cookie_policy') NOT NULL,
	`version` varchar(20) NOT NULL,
	`content` text NOT NULL,
	`effectiveDate` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `legalDocuments_id` PRIMARY KEY(`id`)
);
