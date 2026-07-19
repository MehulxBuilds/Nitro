import { Elysia } from "elysia";

export const rankRoutes = new Elysia({ prefix: "/rank" })
  .get("/rank", () => {})