import { pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

// Example table. Add domain tables here as the MVP evolves.
export const exampleItems = pgTable('example_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
