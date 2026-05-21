const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
});

const runMigrations = async () => {
    try {
        console.log('Running migrations...');

        const migrations = [
            '001_create_users_table.sql',
            '002_create_tokens_table.sql',
            '003_create_files_table.sql'
        ];

        for (const migrationFile of migrations) {
            const sqlPath = path.join(__dirname, migrationFile);
            const sql = fs.readFileSync(sqlPath, 'utf8');

            await new Promise((resolve, reject) => {
                connection.query(sql, (err) => {
                    if (err) {
                        console.error(`Error executing ${migrationFile}:`, err);
                        reject(err);
                    } else {
                        console.log(`✓ ${migrationFile} executed successfully`);
                        resolve();
                    }
                });
            });
        }

        console.log('All migrations completed successfully!');
        connection.end();
    } catch (error) {
        console.error('Migration failed:', error);
        connection.end();
        process.exit(1);
    }
};

runMigrations();
