import { jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import type { MaterialFields } from '../src/features/library/model.js'

export const materials = pgTable('materials', {
  id: text().primaryKey(),
  draft: jsonb().$type<MaterialFields>(),
  published: jsonb().$type<MaterialFields>(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
