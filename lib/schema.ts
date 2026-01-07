import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { createId } from '@paralleldrive/cuid2';

// Users table
export const users = sqliteTable('users', {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    email: text('email').notNull().unique(),
    name: text('name'),
    image: text('image'),
    role: text('role', { enum: ['admin', 'approver', 'viewer'] }).default('approver'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// NextAuth adapter tables
export const accounts = sqliteTable('accounts', {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('providerAccountId').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
});

export const sessions = sqliteTable('sessions', {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    sessionToken: text('sessionToken').notNull().unique(),
    userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
    expires: integer('expires', { mode: 'timestamp' }).notNull(),
});

export const verificationTokens = sqliteTable('verification_tokens', {
    identifier: text('identifier').notNull(),
    token: text('token').notNull().unique(),
    expires: integer('expires', { mode: 'timestamp' }).notNull(),
});


// Prospects table
export const prospects = sqliteTable('prospects', {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    dayAiId: text('day_ai_id').notNull().unique(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    email: text('email'),
    jobTitle: text('job_title'),
    company: text('company'),
    linkedinUrl: text('linkedin_url'),
    context: text('context', { mode: 'json' }), // JSON field for Day.ai context
    generatedMessage: text('generated_message'),
    status: text('status', {
        enum: ['pending', 'approved', 'rejected', 'sent', 'paused']
    }).default('pending'),
    approvedBy: text('approved_by'),
    approvedAt: integer('approved_at', { mode: 'timestamp' }),
    sentToHeyReach: integer('sent_to_heyreach', { mode: 'boolean' }).default(false),
    heyReachCampaignId: text('heyreach_campaign_id'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Approvals table (audit trail)
export const approvals = sqliteTable('approvals', {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    prospectId: text('prospect_id').notNull().references(() => prospects.id),
    userId: text('user_id').notNull().references(() => users.id),
    action: text('action', { enum: ['approved', 'rejected', 'edited'] }).notNull(),
    notes: text('notes'),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Campaigns table
export const campaigns = sqliteTable('campaigns', {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    heyReachId: text('heyreach_id').notNull().unique(),
    name: text('name').notNull(),
    status: text('status'),
    leadsCount: integer('leads_count').default(0),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Audit logs table
export const auditLogs = sqliteTable('audit_logs', {
    id: text('id').primaryKey().$defaultFn(() => createId()),
    userId: text('user_id').notNull(),
    action: text('action').notNull(),
    details: text('details', { mode: 'json' }),
    createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

// Export types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Prospect = typeof prospects.$inferSelect;
export type NewProspect = typeof prospects.$inferInsert;
export type Approval = typeof approvals.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
