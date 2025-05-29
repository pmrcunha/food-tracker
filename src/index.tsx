import { serve } from "@hono/node-server";
import { Hono } from "hono";
import type { FC } from 'hono/jsx'
import { jsxRenderer, useRequestContext } from 'hono/jsx-renderer'
import { compress } from 'hono/compress'
import { serveStatic } from '@hono/node-server/serve-static'
import apiRoutes from "./api/index.js";

import { db } from './db/db.js'
import { Alert, AlertDescription, AlertTitle } from "./components/ui/alert.js";
import { Card, CardContent, CardTitle } from "./components/ui/card.js";
import { MealInputCard } from '@/components/meal-input-card.js'
import { days, foodRecords } from "./db/schema.js";
import { eq } from "drizzle-orm";
import { paramsValidator } from "./api/v1/foodRecord.js";


type Meal = "breakfast" | "lunch" | "snack" | "dinner";
const digestionDescriptions = ["Argh!", "Dunno", "Meh", "Alright", "Great!"]

// setup Hono
const app = new Hono();
app.use(compress())

app.use('/static/*', serveStatic({
  root: './', precompressed: true, onFound: (_path, c) => {
    c.header('Cache-Control', 'max-age=3600')
  }
}))
app.use('/favicon.ico', serveStatic({ path: './orfeu.svg', root: './static/' }))
app.route("/api", apiRoutes);

app.use(
  '*',
  jsxRenderer(
    ({ children }) => {
      return (
        <html lang="en">
          <head>
            <title>Food Tracker</title>
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="description" content="A tool to track what you eat when doing an elimination diet." />
            <link href="/static/styles.css" rel="stylesheet" />
            <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.14.8/dist/cdn.min.js"></script>
            <script defer src="https://unpkg.com/htmx.org@2.0.4" integrity="sha384-HGfztofotfshcF7+8n44JQL2oJmowVChPTg48S+jvZoztPfvwD79OC/LTtG6dMp+" crossorigin="anonymous"></script>
          </head>
          <body class="p-8 bg-slate-100 max-w-[960px] mx-auto">{children}</body>
        </html>
      )
    },
    { docType: true }
  )
)

const Layout: FC = (props) => {
  return (
    <html lang="en">
      <head>
        <title>Food Tracker</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="A tool to track what you eat when doing an elimination diet." />
        <link href="/static/styles.css" rel="stylesheet" />
        <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.14.8/dist/cdn.min.js"></script>
        <script defer src="https://unpkg.com/htmx.org@2.0.4" integrity="sha384-HGfztofotfshcF7+8n44JQL2oJmowVChPTg48S+jvZoztPfvwD79OC/LTtG6dMp+" crossorigin="anonymous"></script>
      </head>
      <body class="p-8 bg-slate-100 max-w-[960px] mx-auto">{props.children}</body>
    </html>
  )
}

const Top: FC<{ messages: { date: string; foodRecords: { meal: string; description: string }[] }[] }> = (props) => {
  return (
    <Layout>
      <h1 class="text-2xl font-semibold">Food Tracker</h1>
      <ul class="flex flex-col gap-8">
        {props.messages.map((message) => {
          return <li class="block">
            <h2 class="text-xl">{message.date}</h2>
            <h3 class="text-lg font-semibold">Breakfast</h3>
            <ul class="list-disc list-inside">
              {message.foodRecords.filter(record => record.meal === 'breakfast').map(record => <li>{record.description}</li>)}
            </ul>
            <h3 class="text-lg font-semibold">Lunch</h3>
            <ul class="list-disc list-inside">
              {message.foodRecords.filter(record => record.meal === 'lunch').map(record => <li>{record.description}</li>)}
            </ul>
            <h3 class="text-lg font-semibold">Afternoon Snack</h3>
            <ul class="list-disc list-inside">
              {message.foodRecords.filter(record => record.meal === 'snack').map(record => <li>{record.description}</li>)}
            </ul>
            <h3 class="text-lg font-semibold">Dinner</h3>
            <ul class="list-disc list-inside">
              {message.foodRecords.filter(record => record.meal === 'dinner').map(record => <li>{record.description}</li>)}
            </ul>
          </li>
        })}
      </ul>
    </Layout>
  )
}

app.get('/', async (c) => {

  const dayRecords = await db.query.days.findMany({
    with: {
      foodRecords: true,
    },
  });
  return c.html(<Top messages={dayRecords} />)
})

app.get('/:date/add', async (c) => {
  const { date } = c.req.param()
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
  const digestion = day?.digestion;

  return c.render(<>
    <h1 class="text-2xl font-semibold">{date}</h1>
    <Alert className="my-8 py-4">
      <AlertTitle>Website under construction</AlertTitle>
      <AlertDescription>Expect rough edges</AlertDescription>
    </Alert>
    <div class="flex flex-col gap-8">
      <MealInputCard meal="breakfast" date={date} foodItems={meals.breakfast} />
      <MealInputCard meal="lunch" date={date} foodItems={meals.lunch} />
      <MealInputCard meal="snack" date={date} foodItems={meals.snack} />
      <MealInputCard meal="dinner" date={date} foodItems={meals.dinner} />
      <Card className="p-8">
        <CardTitle className="text-lg font-medium">Digestion 💩</CardTitle>
        <CardContent className="px-0">
          <div id="digestion" class="grid grid-cols-2 gap-4 px-0">
            <fieldset class="grid gap-3 max-w-sm">
              <label hx-patch={`/${date}/digestion?value=1`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
                <input checked={digestion === 1} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
                <div class="grid gap-1 font-normal">
                  <h2 class="font-medium">😦 Argh!</h2>
                </div>
              </label>
              <label hx-patch={`/${date}/digestion?value=2`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
                <input checked={digestion === 2} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
                <div class="grid gap-1 font-normal">
                  <h2 class="font-medium">🙁 Dunno</h2>
                </div>
              </label>
              <label hx-trigger="click" hx-patch={`/${date}/digestion?value=3`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
                <input checked={digestion === 3} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
                <div class="grid gap-1 font-normal">
                  <h2 class="font-medium">😐 Meh</h2>
                </div>
              </label>
              <label hx-patch={`/${date}/digestion?value=4`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
                <input checked={digestion === 4} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
                <div class="grid gap-1 font-normal">
                  <h2 class="font-medium">🙂 Alright</h2>
                </div>
              </label>
              <label hx-patch={`/${date}/digestion?value=5`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
                <input checked={digestion === 5} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
                <div class="grid gap-1 font-normal">
                  <h2 class="font-medium">😀 Great!</h2>
                </div>
              </label>
            </fieldset>

            <div class="h-full flex items-center justify-center ">
              {digestion && <div class="text-4xl font-semibold">{digestionDescriptions[digestion - 1]}</div>
              }
            </div>
          </div>
        </CardContent>
      </Card>
    </div></>)
})

app.patch("/:date/digestion", async (c) => {
  const { date } = c.req.param()
  const { value } = c.req.query();
  const valueParsed = parseInt(value);
  const day = await db.query.days.findFirst({
    where: (day, { eq }) => eq(day.date, date),
  });
  const digestion = day?.digestion === valueParsed ? null : valueParsed;
  await db
    .update(days)
    .set({ digestion })
    .where(eq(days.date, date))
    .returning();

  const digestionDescriptions = ["Argh!", "Dunno", "Meh", "Alright", "Great!"]

  return c.html(<>
    <fieldset class="grid gap-3 max-w-sm">
      <label hx-patch={`/${date}/digestion?value=1`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
        <input checked={digestion === 1} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
        <div class="grid gap-1 font-normal">
          <h2 class="font-medium">😦 Argh!</h2>
        </div>
      </label>
      <label hx-patch={`/${date}/digestion?value=2`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
        <input checked={digestion === 2} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
        <div class="grid gap-1 font-normal">
          <h2 class="font-medium">🙁 Dunno</h2>
        </div>
      </label>
      <label hx-trigger="click" hx-patch={`/${date}/digestion?value=3`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
        <input checked={digestion === 3} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
        <div class="grid gap-1 font-normal">
          <h2 class="font-medium">😐 Meh</h2>
        </div>
      </label>
      <label hx-patch={`/${date}/digestion?value=4`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
        <input checked={digestion === 4} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
        <div class="grid gap-1 font-normal">
          <h2 class="font-medium">🙂 Alright</h2>
        </div>
      </label>
      <label hx-patch={`/${date}/digestion?value=5`} hx-target="#digestion" class="label gap-3 items-start hover:bg-accent/50 rounded-lg border p-4 has-[input[type='radio']:checked]:border-green-600 has-[input[type='radio']:checked]:bg-green-50 dark:has-[input[type='radio']:checked]:border-green-900 dark:has-[input[type='radio']:checked]:bg-green-950">
        <input checked={digestion === 5} type="radio" name="demo-radio-group-styled" value="no" class="input checked:bg-green-600 checked:border-green-600 dark:checked:bg-input/30 checked:before:bg-background dark:checked:before:bg-primary" />
        <div class="grid gap-1 font-normal">
          <h2 class="font-medium">😀 Great!</h2>
        </div>
      </label>
    </fieldset>

    <div class="h-full flex items-center justify-center ">
      {digestion && <div class="text-4xl font-semibold">{digestion ? digestionDescriptions[digestion - 1] : ''}</div>
      }
    </div></>)
})

app.post("/:date/:meal", paramsValidator, async (c) => {
  const { date, meal: mealString } = c.req.param()
  const meal = mealString as Meal;
  const payload = await c.req.parseBody();
  console.log(date, meal, payload['food'])

  const description = payload['food']
  if (typeof description !== 'string') {
    c.status(400)
    return c.html(<div>Invalid input!</div>)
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
    description,
  };
  await db.insert(foodRecords).values(recordDb);
  const newItems = await db.query.foodRecords.findMany({
    where: (items, { eq, and }) => and(eq(items.date, date), eq(items.meal, meal))
  })
  return c.html(<>
    {newItems.map(item =>
      <tr>
        <td>{item.description}</td>
      </tr>)}
  </>)
})

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
