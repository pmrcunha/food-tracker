import { serve } from "@hono/node-server";
import { Hono } from "hono";
import type { FC } from 'hono/jsx'
import apiRoutes from "./api/index.js";

import { db } from './db/db.js'

// setup Hono
const app = new Hono();

app.route("/api", apiRoutes);

const Layout: FC = (props) => {
  return (
    <html>
      <body>{props.children}</body>
    </html>
  )
}

const Top: FC<{ messages: any[] }> = (props) => {
  return (
    <Layout>
      <h1>Food Tracker</h1>
      <ul>
        {props.messages.map((message) => {
          return <li>
            <h2>{message.date}</h2>
            <h3>Breakfast</h3>
            <ul>
              {message.foodRecords.filter(record => record.meal === 'breakfast').map(record => <li>{record.description}</li>)}
            </ul>
            <h3>Lunch</h3>
            <ul>
              {message.foodRecords.filter(record => record.meal === 'lunch').map(record => <li>{record.description}</li>)}
            </ul>
            <h3>Afternoon Snack</h3>
            <ul>
              {message.foodRecords.filter(record => record.meal === 'snack').map(record => <li>{record.description}</li>)}
            </ul>
            <h3>Dinner</h3>
            <ul>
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

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
