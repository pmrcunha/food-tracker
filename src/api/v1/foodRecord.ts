import { Hono } from "hono";
import { validator } from "hono/validator";
import { db } from "@/db/db.js";
import { z } from "zod/v4";
import { foodRecords } from "@/db/schema.js";
import { eq } from "drizzle-orm";

const FoodRecordParams = z.object({
  date: z.iso.date(),
  meal: z.enum(["breakfast", "lunch", "snack", "dinner"]),
  id: z.string().optional(),
});

export const paramsValidator = validator("param", (value, c) => {
  const parsed = FoodRecordParams.safeParse(value);
  if (!parsed.success) {
    console.log(parsed);
    return c.text("Invalid params!", 400);
  }
  return parsed.data;
});

const app = new Hono();

/** List meal items */
app.get("/:date/:meal", paramsValidator, async (c) => {
  const { date, meal } = c.req.valid("param");

  const items = await db.query.foodRecords.findMany({
    where: (items, { eq, and }) =>
      and(eq(items.date, date), eq(items.meal, meal)),
  });
  return c.json(items);
});

/** Add meal item */
app.post("/:date/:meal", paramsValidator, async (c) => {
  const payload = await c.req.json();
  const { date, meal } = c.req.valid("param");

  const dayRecord = await db.query.days.findFirst({
    where: (days, { eq }) => eq(days.date, date),
    columns: { id: true },
  });

  if (!dayRecord) {
    c.status(400);
    return c.json({ error: "No record exists for this date" });
  }

  const recordDb: typeof foodRecords.$inferInsert = {
    date,
    dayRecordId: dayRecord.id,
    meal,
    description: payload.description,
  };
  const result = await db.insert(foodRecords).values(recordDb).returning();
  return c.json(result);
});

/** Delete meal item */
app.delete("/:date/:meal/:id", paramsValidator, async (c) => {
  return c.text("todo");
});

/** Update meal item */
app.put("/:date/:meal/:id", paramsValidator, async (c) => {
  const payload = await c.req.json();
  const { date, meal, id } = c.req.valid("param");
  if (typeof id !== "number") {
    c.status(400);
    return c.json({ error: "ID is required" });
  }

  const dayRecord = await db.query.days.findFirst({
    where: (days, { eq }) => eq(days.date, date),
    columns: { id: true },
  });

  if (!dayRecord) {
    c.status(400);
    return c.json({ error: "No record exists for this date" });
  }

  const recordDb: typeof foodRecords.$inferInsert = {
    date,
    dayRecordId: dayRecord.id,
    meal,
    description: payload.description,
  };
  const result = await db
    .update(foodRecords)
    .set(recordDb)
    .where(eq(foodRecords.id, id))
    .returning();
  return c.json(result);
});

export default app;
