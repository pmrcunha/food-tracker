import { Hono } from "hono";
import { db } from "@/db/db.js";
import { users } from "@/db/schema.js";

const app = new Hono();

app.post("/", async (c) => {
  const body = await c.req.json();
  const { name } = body;

  const user: typeof users.$inferInsert = {
    name,
  };

  await db.insert(users).values(user);
  console.log("New user created!");
  return c.json({});
});

export default app;
