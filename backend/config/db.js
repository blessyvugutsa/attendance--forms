import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// PostgreSQL connection configuration
const { Pool } = pg;

// Check for Render DATABASE_URL first, then fall back to individual environment variables
const dbConfig = {
  connectionString: process.env.DATABASE_URL,
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'attendance_db',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

// Create connection pool
const db = new Pool(dbConfig);

console.log('PostgreSQL Database connection pool initialized.');
console.log(`Connecting to: ${dbConfig.host || 'DATABASE_URL'}:${dbConfig.port || '5432'}/${dbConfig.database}`);

export default db;