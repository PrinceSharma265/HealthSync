-- Signup OTP Table for OTP-based account creation
-- This table stores temporary OTPs for email verification during signup

USE `healthsync`;

CREATE TABLE IF NOT EXISTS `signup_otps` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(255) NOT NULL,
  `otp_hash` VARCHAR(255) NOT NULL,
  `user_data` JSON NOT NULL,
  `expires_at` TIMESTAMP NOT NULL,
  `attempts` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_email` (`email`),
  KEY `idx_expires` (`expires_at`),
  KEY `idx_email_expires` (`email`, `expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cleanup: Delete expired OTPs older than 1 hour
-- This can be run periodically via cron job or scheduled task
-- DELETE FROM signup_otps WHERE expires_at < NOW() - INTERVAL 1 HOUR;







