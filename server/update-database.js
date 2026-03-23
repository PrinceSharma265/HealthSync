import mysql from 'mysql2/promise';

const pool = await mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1qazxcvb',
  database: process.env.DB_NAME || 'healthsync',
  waitForConnections: true,
  connectionLimit: 10,
});

async function updateDatabase() {
  try {
    console.log('Updating database schema...');
    
    // Add appointment_type column to appointments table if it doesn't exist
    try {
      await pool.query(`
        ALTER TABLE appointments 
        ADD COLUMN appointment_type ENUM('in_person', 'online') DEFAULT 'in_person' AFTER reason
      `);
      console.log('✓ Added appointment_type column to appointments table');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ appointment_type column already exists');
      } else {
        throw error;
      }
    }
    
    // Add profile_picture column to doctors table if it doesn't exist
    try {
      await pool.query(`
        ALTER TABLE doctors 
        ADD COLUMN profile_picture VARCHAR(500) NULL AFTER education
      `);
      console.log('✓ Added profile_picture column to doctors table');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ profile_picture column already exists');
      } else {
        throw error;
      }
    }
    
    // Create chat_messages table if it doesn't exist
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS chat_messages (
          id INT NOT NULL AUTO_INCREMENT,
          appointment_id INT NOT NULL,
          sender_id INT NOT NULL,
          sender_type ENUM('patient', 'doctor') NOT NULL,
          message TEXT NOT NULL,
          message_type ENUM('text', 'image', 'file') DEFAULT 'text',
          file_path VARCHAR(500) NULL,
          is_read BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          KEY idx_appointment (appointment_id),
          KEY idx_sender (sender_id),
          KEY idx_created (created_at),
          CONSTRAINT fk_chat_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
          CONSTRAINT fk_chat_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB
      `);
      console.log('✓ Created chat_messages table');
    } catch (error) {
      if (error.code === 'ER_TABLE_EXISTS_ERROR') {
        console.log('✓ chat_messages table already exists');
      } else {
        throw error;
      }
    }
    
    console.log('Database update completed successfully!');
    
  } catch (error) {
    console.error('Error updating database:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

updateDatabase();
