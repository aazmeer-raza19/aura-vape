-- CreateTable
CREATE TABLE `OrderReview` (
    `id` VARCHAR(36) NOT NULL,
    `orderId` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `customerName` VARCHAR(191) NOT NULL,
    `ratingOverall` INTEGER NOT NULL,
    `ratingDelivery` INTEGER NOT NULL,
    `ratingService` INTEGER NOT NULL,
    `ratingWebsite` INTEGER NOT NULL,
    `comment` TEXT NULL,
    `isPublic` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `OrderReview_orderId_key`(`orderId`),
    INDEX `OrderReview_isPublic_createdAt_idx`(`isPublic`, `createdAt`),
    INDEX `OrderReview_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `OrderReview` ADD CONSTRAINT `OrderReview_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderReview` ADD CONSTRAINT `OrderReview_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
