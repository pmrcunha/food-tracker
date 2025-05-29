import { Hono } from "hono";
import usersRoutes from "./users.js";
import dayRoutes from "./dayRecord.js";

const app = new Hono();

app.route("/users", usersRoutes);
app.route("/days", dayRoutes);

export default app;
