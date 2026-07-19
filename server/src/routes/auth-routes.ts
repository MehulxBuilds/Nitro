import { Elysia } from "elysia";

export const authRoutes = new Elysia({ prefix: "/auth" })
  .post("/login", () => {})
  .post("/register", () => {})
  .get("/me", () => "hi");