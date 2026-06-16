import { pgTable, uuid, text, doublePrecision, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const gps_readings = pgTable('gps_readings', {
  time: timestamp('time', { withTimezone: true }).notNull(),
  station_id: uuid('station_id').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  altitude_m: doublePrecision('altitude_m'),
  accuracy_m: doublePrecision('accuracy_m'),
  speed_kmh: doublePrecision('speed_kmh'),
  heading_deg: doublePrecision('heading_deg'),
  source: text('source', { enum: ['gps', 'manual', 'estimated'] }).default('gps'),
  metadata: jsonb('metadata'),
});

export type GpsReading = typeof gps_readings.$inferSelect;
export type NewGpsReading = typeof gps_readings.$inferInsert;
