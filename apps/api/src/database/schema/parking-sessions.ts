import { sql } from 'drizzle-orm';
import {
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from 'drizzle-orm/pg-core';
import { spots } from './spots';

export const parkingSessions = pgTable(
  'parking_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    licensePlate: varchar('license_plate', { length: 16 }).notNull(),
    spotId: uuid('spot_id')
      .notNull()
      .references(() => spots.id),
    checkedInAt: timestamp('checked_in_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    checkedOutAt: timestamp('checked_out_at', { withTimezone: true })
  },
  (table) => [
    uniqueIndex('parking_sessions_active_plate_unique')
      .on(table.licensePlate)
      .where(sql`${table.checkedOutAt} IS NULL`),
    uniqueIndex('parking_sessions_active_spot_unique')
      .on(table.spotId)
      .where(sql`${table.checkedOutAt} IS NULL`)
  ]
);

export type ParkingSession = typeof parkingSessions.$inferSelect;
export type NewParkingSession = typeof parkingSessions.$inferInsert;
