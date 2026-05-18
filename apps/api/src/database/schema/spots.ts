import {
  pgEnum,
  pgTable,
  timestamp,
  unique,
  uuid,
  varchar
} from 'drizzle-orm/pg-core';
import { bays } from './bays';

export const spotStatusEnum = pgEnum('spot_status', ['available', 'occupied']);

export const spots = pgTable(
  'spots',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    bayId: uuid('bay_id')
      .notNull()
      .references(() => bays.id, { onDelete: 'cascade' }),
    spotNumber: varchar('spot_number', { length: 32 }).notNull(),
    status: spotStatusEnum('status').notNull().default('available'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [
    unique('spots_bay_number_unique').on(table.bayId, table.spotNumber)
  ]
);

export type Spot = typeof spots.$inferSelect;
export type NewSpot = typeof spots.$inferInsert;
