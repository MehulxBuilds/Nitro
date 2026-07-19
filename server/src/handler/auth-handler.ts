import { Elysia, t } from "elysia";
import { client } from "../config/db";
import bcrypt from "bcrypt";
import { jwt } from "@elysia/jwt";

export const authHandler = new Elysia({ prefix: "/auth" })
  .use(
    jwt({
      name: "jwt",
      secret: process.env.JWT_SECRET!,
      exp: "30d"
    })
  )
  .post("/login", async ({ body, jwt, status }) => {
    try {
      const { email, password } = body;

      if (!email || !password)
        return { success: false, message: "All fields are required" };

      // Find user
      const user = await client.user.findFirst({ where: { email } });
      if (!user) return status(404, { success: false, message: "Invalid credentials" });

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return { success: false, message: "Invalid credentials" };
      }

      const token = await jwt.sign({ id: user.id });

      return status(200, { success: true, token, user });
    } catch (error) {
      console.error("Register error:", error);
      return status(500, { success: false, message: "Server error" });
    }
  }, {
    body: t.Object({
      email: t.String(),
      password: t.String()
    })
  })
  .post("/register", async ({ body, jwt, status }) => {
    try {
      const { name, email, password } = body;

      if (!name || !email || !password)
        return status(400, {
          success: false,
          message: "All fields are required"
        });

      // Check if user exists
      const existingUser = await client.user.findFirst({
        where: {
          email
        }
      });
      if (existingUser) return status(400, { success: false, message: "User already exists" });

      // Hash password
      const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));

      // Create user
      const user = await client.user.create({
        data: {
          name,
          email,
          password: hashedPassword
        }
      });

      const token = await jwt.sign({ id: user.id });

      return status(201, { success: true, token, user });
    } catch (error) {
      console.error("Register error:", error);
      return status(500, { success: false, message: "Server error" });
    }
  }, {
    body: t.Object({
      name: t.String(),
      email: t.String(),
      password: t.String()
    })
  })
  .resolve(async ({ headers, jwt, status }) => {
    const authHeader = headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return status(401, {
        success: false,
        message: "Not authorized",
      });
    }

    const token = authHeader.slice(7);
    const payload = await jwt.verify(token);

    if (!payload) {
      return status(401, {
        success: false,
        message: "Invalid token",
      });
    }

    return {
      userId: payload.id,
    };
  })
  .get("/me", async ({ userId, status }) => {
    try {
      const user = await client.user.findUnique({
        where: {
          id: userId as string
        },
        select: {
          name: true,
          email: true,
          createdAt: true,
        }
      })

      if (!user) {
        return status(200, { success: false, message: "User not found" });
      }

      return status(200, { success: true, user });
    } catch (error) {
      console.error("Get user error:", error);
      return status(500, { success: false, message: "Server error" });
    }
  });
