import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Check for Clever Cloud MySQL environment variables first, then fall back to local .env
const dbConfig = {
  host: process.env.MYSQL_HOST || process.env.DB_HOST || 'localhost',
  port: process.env.MYSQL_PORT || process.env.DB_PORT || 3306,
  user: process.env.MYSQL_USER || process.env.DB_USER || 'root',
  password: process.env.MYSQL_PASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || process.env.DB_NAME || 'attendance_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 10000,
  acquireTimeout: 10000,
  timeout: 10000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
};

// Create a connection pool
const db = mysql.createPool(dbConfig);

console.log('MySQL Database connection pool initialized.');
console.log(`Connecting to: ${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`);

export default db;