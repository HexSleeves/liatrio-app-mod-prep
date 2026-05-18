import {
  integer,
  pgTable,
  timestamp,
  uuid,
  varchar
} from 'drizzle-orm/pg-core';

export const floors = pgTable('floors', {
  id: uuid('id').defaultRandom().primaryKey(),
  number: integer('number').notNull().unique(),
  label: varchar('label', { length: 64 }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull()
});

export type Floor = typeof floors.$inferSelect;
export type NewFloor = typeof floors.$inferInsert;
