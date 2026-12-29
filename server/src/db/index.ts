import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema/index';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/dala_pos',
  // Connection pool configuration for scale (1000+ concurrent users)
  max: 50, // Maximum number of connections in the pool
  min: 10, // Minimum number of connections to keep idle
  idleTimeoutMillis: 30000, // Close idle connections after 30 seconds
  connectionTimeoutMillis: 5000, // Return error after 5 seconds if connection cannot be acquired
  maxUses: 7500, // Close a connection after 7500 uses to prevent memory leaks
});

export const db = drizzle(pool, { schema });

export type Database = typeof db;
