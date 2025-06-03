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
import {Sidebar} from '@/components/sidebar.js'
import { days, foodRecords } from "./db/schema.js";
import { eq } from "drizzle-orm";
import { paramsValidator } from "./api/v1/foodRecord.js";
import { html } from "hono/html";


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
    async ({ children }) => {

  const dayRecords = await db.query.days.findMany({
    with: {
      foodRecords: true,
    },
  });

      return (
        <html lang="en">
          <head>
            <title>Food Tracker</title>
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="description" content="A tool to track what you eat when doing an elimination diet." />
            <link href="/static/styles.css" rel="stylesheet" />
            <script src="/static/toaster.js" defer />
            <script src="/static/sidebar.js" defer />
             <script>{html`
              document.addEventListener('alpine:init', () => {
                window.basecoat.registerToast(Alpine);
                window.basecoat.registerSidebar(Alpine);
              });
            `}</script>           
            <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.14.8/dist/cdn.min.js"></script>
            <script defer src="https://unpkg.com/htmx.org@2.0.4" integrity="sha384-HGfztofotfshcF7+8n44JQL2oJmowVChPTg48S+jvZoztPfvwD79OC/LTtG6dMp+" crossorigin="anonymous"></script>
          </head>
          <body class="">
<Sidebar dayRecords={dayRecords} />
            <main x-data>
<header className="group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 flex h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
                  <button class="btn-icon-ghost" {...{'@click': "$dispatch('sidebar:toggle')"}}>
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-panel-left"><rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M9 3v18"></path></svg>
                  </button>
        <h1 className="text-base font-medium">Documents</h1>
      </div>
    </header>
            <div class="p-8 bg-slate-100 max-w-[960px] mx-auto">{children}</div>
            </main>
            <div id="toaster" class="toaster"></div>
            <template id="toast-template">
              <div class="toast" role="status" aria-atomic="true" x-bind="$toastBindings">
                <div class="toast-content">
                  <div class="flex items-center justify-between gap-x-3 p-4 [&>svg]:size-4 [&>svg]:shrink-0 [&>[role=img]]:size-4 [&>[role=img]]:shrink-0 [&>[role=img]>svg]:size-4">
                    <template x-if="config.icon">
                      <span aria-hidden="true" role="img" x-html="config.icon"></span>
                    </template>
                    <template x-if="!config.icon && config.category === 'success'">
                      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-icon lucide-circle-check">
                        <circle cx="12" cy="12" r="10" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                    </template>
                    <template x-if="!config.icon && config.category === 'error'">
                      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-x-icon lucide-circle-x">
                        <circle cx="12" cy="12" r="10" />
                        <path d="m15 9-6 6" />
                        <path d="m9 9 6 6" />
                      </svg>
                    </template>
                    <template x-if="!config.icon && config.category === 'info'">
                      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-info-icon lucide-info">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                      </svg>
                    </template>
                    <template x-if="!config.icon && config.category === 'warning'">
                      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-triangle-alert-icon lucide-triangle-alert">
                        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
                        <path d="M12 9v4" />
                        <path d="M12 17h.01" />
                      </svg>
                    </template>
                    <section class="flex-1 flex flex-col gap-0.5 items-start">
                      <template x-if="config.title">
                        <h2 class="font-medium" x-text="config.title"></h2>
                      </template>
                      <template x-if="config.description">
                        <p class="text-muted-foreground" x-text="config.description"></p>
                      </template>
                    </section>
                    <template x-if="config.action || config.cancel">
                      <footer class="flex flex-col gap-1 self-start">
                        <template x-if="config.action?.click">
                          <button type="button" class="btn h-6 text-xs px-2.5 rounded-sm" x-on:click="executeAction(config.action.click)" x-text="config.action.label"></button>
                        </template>
                        <template x-if="config.action?.url">
                          <a href="config.action.url" class="btn h-6 text-xs px-2.5 rounded-sm" x-text="config.action.label"></a>
                        </template>
                        <template x-if="config.cancel?.click">
                          <button type="button" class="btn-outline h-6 text-xs px-2.5 rounded-sm" x-on:click="executeAction(config.cancel.click)" x-text="config.cancel.label"></button>
                        </template>
                        <template x-if="config.cancel?.url">
                          <a href="config.cancel.url" class="btn-outline h-6 text-xs px-2.5 rounded-sm" x-text="config.cancel.label"></a>
                        </template>
                      </footer>
                    </template>
                  </div>
                </div>
              </div>
            </template>
          </body>
        </html>
      )
    },
    { docType: true }
  )
)

app.get('/', async (c) => {
  const dayRecords = await db.query.days.findMany({
    with: {
      foodRecords: true,
    },
  });

  const days = dayRecords.map(day => {
    const meals: Record<Meal, { id: number; description: string }[]> = {
      breakfast: [],
      lunch: [],
      snack: [],
      dinner: [],
    };
    day?.foodRecords.forEach((record) => {
      meals[record.meal].push({ id: record.id, description: record.description });
    });
    return {...day, ...meals}
  })



  return c.render(<>
    <main x-data>
      <h1 class="text-2xl font-extrabold">Records</h1>
      <div class="mb-4">{days.map(day => <div>
        <h2 class="text-xl font-semibold">{day.date}</h2>

        {(['breakfast', 'lunch', 'snack', 'dinner'] as Meal[]).map((meal) => (<>
          <table class="table mb-8">
            <thead>
              <tr>
                <th>{meal.toUpperCase()}</th>
              </tr>
            </thead>
            <tbody>
              {day[meal]?.map(item =>
                <tr>
                  <td>{item.description}</td>
                </tr>)}
            </tbody>
          </table></>))}
      </div>)}</div>
    </main></>)
})

app.get('/:date/add', async (c) => {
  const { date } = c.req.param()
  let day;
  day = await db.query.days.findFirst({
    where: (day, { eq }) => eq(day.date, date),
    with: {
      foodRecords: true,
    },
  });
  console.log(day)
  if(typeof day === 'undefined') {
    const dayRecordDb: typeof days.$inferInsert = {
      date,
      userId: 1,
    };
    const record = await db.insert(days).values(dayRecordDb).returning();
    day = {...record, foodRecords: [], digestion: undefined}
  }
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
    <div class="flex flex-col gap-8">
      <MealInputCard meal="breakfast" date={date} foodItems={meals.breakfast} />
      <MealInputCard meal="lunch" date={date} foodItems={meals.lunch} />
      <MealInputCard meal="snack" date={date} foodItems={meals.snack} />
      <MealInputCard meal="dinner" date={date} foodItems={meals.dinner} />
      <Card className="p-8">
        <CardTitle className="text-lg font-medium">Digestion 💩</CardTitle>
        <CardContent className="px-0">
          <div id="digestion" class="grid sm:grid-cols-2 grid-cols-1 gap-4 px-0">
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

            <div class="h-full hidden items-center justify-center sm:flex">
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

  const description = payload['food']
  if (typeof description !== 'string' || description.length === 0) {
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
