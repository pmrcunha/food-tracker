import { sqliteTable as table } from "drizzle-orm/sqlite-core";
import * as t from "drizzle-orm/sqlite-core";
import type { AnySQLiteColumn } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

export const users = table("users", {
  id: t.int().primaryKey({ autoIncrement: true }),
  name: t.text().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  days: many(days),
}));

export const days = table("days", {
  id: t.int().primaryKey({ autoIncrement: true }),
  userId: t.int("user_id").references((): AnySQLiteColumn => users.id),
  date: t.text().unique(),
  digestion: t.int(),
});

export const daysRelations = relations(days, ({ many, one }) => ({
  users: one(users, {
    fields: [days.userId],
    references: [users.id],
  }),
  foodRecords: many(foodRecords),
}));

export const foodRecords = table("food_records", {
  id: t.int().primaryKey({ autoIncrement: true }),
  date: t.text().notNull(),
  dayRecordId: t
    .int("day_record_id")
    .references((): AnySQLiteColumn => days.id)
    .notNull(),
  meal: t.text().$type<"breakfast" | "lunch" | "snack" | "dinner">().notNull(),
  description: t.text().notNull(),
});

export const foodRecordsRelations = relations(foodRecords, ({ one }) => ({
  days: one(days, {
    fields: [foodRecords.dayRecordId],
    references: [days.id],
  }),
}));
