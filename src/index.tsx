import { serve } from "@hono/node-server";
import { Hono } from "hono";
import type { FC } from 'hono/jsx'
import { serveStatic } from '@hono/node-server/serve-static'
import apiRoutes from "./api/index.js";

import { db } from './db/db.js'
import { Alert, AlertDescription, AlertTitle } from "./components/ui/alert.js";
import { Input } from "./components/ui/input.js";
import { Card, CardContent, CardTitle } from "./components/ui/card.js";
import { Button } from "./components/ui/button.js";

// setup Hono
const app = new Hono();

app.use('/static/*', serveStatic({ root: './' }))
app.use('/favicon.ico', serveStatic({ path: './orfeu.svg', root: './static/' }))
app.route("/api", apiRoutes);

const Layout: FC = (props) => {
  return (
    <html>
      <head>
        <link href="/static/styles.css" rel="stylesheet" />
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
  return c.html(<Layout>
    <h1 class="text-2xl font-semibold">{date}</h1>
    <Alert className="my-8 py-4">
      <AlertTitle>Website under construction</AlertTitle>
      <AlertDescription>Expect rough edges</AlertDescription>
    </Alert>
    <div class="flex flex-col gap-8">
      <Card className="p-8">
        <CardTitle className="flex justify-between text-lg font-medium">Breakfast <Button size="icon" variant="outline">+</Button></CardTitle>
        <CardContent className="px-0">
          <Input type="text" />
        </CardContent>
      </Card>
      <Card className="p-8">
        <CardTitle className="flex justify-between text-lg font-medium">Lunch <Button size="icon" variant="outline">+</Button></CardTitle>
        <CardContent className="px-0">
          <Input type="text" />
        </CardContent>
      </Card>
      <Card className="p-8">
        <CardTitle className="flex justify-between text-lg font-medium">Afternoon Snack <Button size="icon" variant="outline">+</Button></CardTitle>
        <CardContent className="px-0">
          <Input type="text" />
        </CardContent>
      </Card>
      <Card className="p-8">
        <CardTitle className="flex justify-between text-lg font-medium">Dinner <Button size="icon" variant="outline">+</Button></CardTitle>
        <CardContent className="px-0">
          <Input type="text" />
        </CardContent>
      </Card>
      <Card className="p-8">
        <CardTitle className="text-lg font-medium">Digestion 💩</CardTitle>
        <CardContent className="flex flex-row gap-4 px-0">
          <Button size="icon" variant="outline">😦</Button>
          <Button size="icon" variant="outline">🙁</Button>
          <Button size="icon" variant="outline">😐</Button>
          <Button size="icon" variant="outline">🙂</Button>
          <Button size="icon" variant="outline">😀</Button>
        </CardContent>
      </Card>
    </div>
  </Layout>)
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
