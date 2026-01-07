#!/usr/bin/env node

/**
 * Initialize the database with required tables
 */

import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import * as schema from '../lib/schema';

const sqlite = new Database('data.db');
const db = drizzle(sqlite, { schema });

console.log('🔧 Initializing database...\n');

// Create tables manually
const createTablesSql = `
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  image TEXT,
  role TEXT DEFAULT 'approver',
  created_at INTEGER
);

-- Accounts table (NextAuth)
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  providerAccountId TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT
);

-- Sessions table (NextAuth)
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  sessionToken TEXT NOT NULL UNIQUE,
  userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);

-- Verification tokens (NextAuth)
CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expires INTEGER NOT NULL
);

-- Prospects table
CREATE TABLE IF NOT EXISTS prospects (
  id TEXT PRIMARY KEY,
  day_ai_id TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  job_title TEXT,
  company TEXT,
  linkedin_url TEXT,
  context TEXT,
  generated_message TEXT,
  status TEXT DEFAULT 'pending',
  approved_by TEXT,
  approved_at INTEGER,
  sent_to_heyreach INTEGER DEFAULT 0,
  heyreach_campaign_id TEXT,
  created_at INTEGER,
  updated_at INTEGER
);

-- Approvals table
CREATE TABLE IF NOT EXISTS approvals (
  id TEXT PRIMARY KEY,
  prospect_id TEXT NOT NULL REFERENCES prospects(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  action TEXT NOT NULL,
  notes TEXT,
  created_at INTEGER
);

-- Campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  heyreach_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT,
  leads_count INTEGER DEFAULT 0,
  created_at INTEGER
);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at INTEGER
);
`;

try {
    sqlite.exec(createTablesSql);
    console.log('✅ Database initialized successfully!\n');
    console.log('Tables created:');
    console.log('  - users');
    console.log('  - accounts (NextAuth)');
    console.log('  - sessions (NextAuth)');
    console.log('  - verification_tokens (NextAuth)');
    console.log('  - prospects');
    console.log('  - approvals');
    console.log('  - campaigns');
    console.log('  - audit_logs\n');

    sqlite.close();
    process.exit(0);
} catch (error) {
    console.error('❌ Error initializing database:', error);
    sqlite.close();
    process.exit(1);
}
