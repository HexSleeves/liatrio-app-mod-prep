import { pgTable, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core';
import { floors } from './floors';

export const bays = pgTable(
  'bays',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    floorId: uuid('floor_id')
      .notNull()
      .references(() => floors.id, { onDelete: 'cascade' }),
    label: varchar('label', { length: 64 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [unique('bays_floor_label_unique').on(table.floorId, table.label)]
);

export type Bay = typeof bays.$inferSelect;
export type NewBay = typeof bays.$inferInsert;
