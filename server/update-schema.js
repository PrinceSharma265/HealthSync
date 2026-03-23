import mysql from 'mysql2/promise';

async function updateSchema() {
    const pool = await mysql.createPool({
        host: 'localhost',
        user: 'root',
        password: '1qazxcvb',
        database: 'healthsync',
        waitForConnections: true,
        connectionLimit: 10,
    });

    try {
        console.log('Adding profile_picture column to doctors table...');
        
        // Check if column already exists
        const [columns] = await pool.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = 'healthsync' 
            AND TABLE_NAME = 'doctors' 
            AND COLUMN_NAME = 'profile_picture'
        `);
        
        if (columns.length === 0) {
            // Add profile_picture column to doctors table
            await pool.query(`
                ALTER TABLE doctors 
                ADD COLUMN profile_picture VARCHAR(500) NULL AFTER education
            `);
            console.log('✅ profile_picture column added to doctors table');
        } else {
            console.log('✅ profile_picture column already exists');
        }
        
        console.log('✅ Database schema updated successfully!');
        
    } catch (error) {
        console.error('❌ Error updating database schema:', error);
    } finally {
        await pool.end();
    }
}

updateSchema();
