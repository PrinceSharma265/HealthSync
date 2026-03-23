-- Update database to add chat functionality
USE `healthsync`;

-- Add appointment_type column to appointments table if it doesn't exist
ALTER TABLE `appointments` 
ADD COLUMN IF NOT EXISTS `appointment_type` ENUM('in_person', 'online') DEFAULT 'in_person' AFTER `reason`;

-- Add profile_picture column to doctors table if it doesn't exist
ALTER TABLE `doctors` 
ADD COLUMN IF NOT EXISTS `profile_picture` VARCHAR(500) NULL AFTER `education`;

-- Create chat_messages table if it doesn't exist
CREATE TABLE IF NOT EXISTS `chat_messages` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `appointment_id` INT NOT NULL,
  `sender_id` INT NOT NULL,
  `sender_type` ENUM('patient', 'doctor') NOT NULL,
  `message` TEXT NOT NULL,
  `message_type` ENUM('text', 'image', 'file') DEFAULT 'text',
  `file_path` VARCHAR(500) NULL,
  `is_read` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_appointment` (`appointment_id`),
  KEY `idx_sender` (`sender_id`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `fk_chat_appointment` FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_chat_sender` FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;