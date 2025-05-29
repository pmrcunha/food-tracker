import { Hono } from "hono";
import { db } from "@/db/db.js";
import { days, foodRecords } from "@/db/schema.js";
import { z } from "zod/v4";
import foodRoutes from "./foodRecord.js";
import { eq } from "drizzle-orm";

type Meal = "breakfast" | "lunch" | "snack" | "dinner";

const CreateDayRecordPayload = z.object({
  date: z.iso.date(),
  breakfast: z.array(z.string()).optional(),
  lunch: z.array(z.string()).optional(),
  snack: z.array(z.string()).optional(),
  dinner: z.array(z.string()).optional(),
  digestion: z.number().min(1).max(5).optional(),
});

const app = new Hono();

/** List all day records */
app.get("/", async (c) => {
  const dayRecords = await db.query.days.findMany({
    with: {
      foodRecords: true,
    },
  });

  const response = dayRecords.map((record) => {
    const meals = record.foodRecords.reduce<
      Record<
        "breakfast" | "lunch" | "snack" | "dinner",
        { id: number; description: string }[]
      >
    >(
      (acc, rec) => {
        acc[rec.meal].push({ id: rec.id, description: rec.description });
        return acc;
      },
      {
        breakfast: [],
        lunch: [],
        snack: [],
        dinner: [],
      },
    );
    return {
      ...record,
      ...meals,
      foodRecords: undefined,
    };
  });

  return c.json(response);
});

/** Create a new day record */
app.post("/", async (c) => {
  const payload = await c.req.json();

  // input validation
  try {
    CreateDayRecordPayload.parse(payload);
    console.log({ payload });
  } catch (error) {
    if (error instanceof z.ZodError) {
      c.status(400);
      return c.json(error.issues.map((issue) => issue.message));
    }
  }

  // DB
  try {
    const dayRecordDb: typeof days.$inferInsert = {
      date: payload.date,
      userId: 1,
      digestion: payload.digestion,
    };
    const result = await db.insert(days).values(dayRecordDb).returning();
    console.log(result);

    const breakfastRecords: (typeof foodRecords.$inferInsert)[] =
      payload.breakfast?.map((food: string) => ({
        description: food,
        meal: "breakfast",
        date: payload.date,
        dayRecordId: result[0].id,
      })) || [];
    console.log(breakfastRecords);
    const foodRecordsDb = [...breakfastRecords];
    for (const record of foodRecordsDb) {
      await db.insert(foodRecords).values(record);
    }
    return c.json({ message: "Day record created!", date: payload.date });
  } catch (error) {
    console.error(error);
    c.status(500);
    return c.json({ error: error });
  }
});

app.get("/:date", async (c) => {
  const { date } = c.req.param();
  const day = await db.query.days.findFirst({
    where: (day, { eq }) => eq(day.date, date),
    with: {
      foodRecords: true,
    },
  });
  const meals: Record<Meal, { id: number; description: string }[]> = {
    breakfast: [],
    lunch: [],
    snack: [],
    dinner: [],
  };
  day?.foodRecords.forEach((record) => {
    meals[record.meal].push({ id: record.id, description: record.description });
  });
  return c.json({ ...day, ...meals, foodRecords: undefined });
});

app.patch("/:date/digestion", async (c) => {
  const { date } = c.req.param();
  const { value } = c.req.query();
  const valueParsed = parseInt(value);
  const day = await db
    .update(days)
    .set({ digestion: valueParsed })
    .where(eq(days.date, date))
    .returning();
  return c.json(day);
});

app.route("/", foodRoutes);

export default app;
