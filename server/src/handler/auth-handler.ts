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
  .post(
    "/login",
    async ({ body, jwt, status }) => {
      try {
        const { email, password } = body;

        const user = await client.user.findUnique({
          where: { email },
        });

        if (!user) {
          return status(401, {
            success: false,
            message: "Invalid credentials",
          });
        }

        const passwordMatches = await bcrypt.compare(password, user.password);

        if (!passwordMatches) {
          return status(401, {
            success: false,
            message: "Invalid credentials",
          });
        }

        const token = await jwt.sign({ id: user.id });

        return status(200, {
          success: true,
          message: "Login successful",
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            plan: user.plan,
            analysisCount: user.analysisCount,
            lastAnalysisDate: user.lastAnalysisDate,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          },
        });
      } catch (error) {
        console.error("Login error:", error);
        return status(500, {
          success: false,
          message: "Server error",
        });
      }
    },
    {
      body: t.Object({
        email: t.String({ format: "email", minLength: 1 }),
        password: t.String({ minLength: 1 }),
      }),
      response: {
        200: t.Object({
          success: t.Literal(true),
          message: t.String(),
          token: t.String(),
          user: t.Object({
            id: t.String(),
            name: t.String(),
            email: t.String(),
            plan: t.String(),
            analysisCount: t.Number(),
            lastAnalysisDate: t.Nullable(t.Date()),
            createdAt: t.Date(),
            updatedAt: t.Date(),
          }),
        }),
        401: t.Object({
          success: t.Literal(false),
          message: t.String(),
        }),
        500: t.Object({
          success: t.Literal(false),
          message: t.String(),
        }),
      },
    },
  )
  .post("/register", async ({ body, jwt, status }) => {
    try {
      const { name, email, password } = body;

      if (!name || !email || !password)
        return status(401, {
          success: false,
          message: "All fields are required"
        });

      // Check if user exists
      const existingUser = await client.user.findFirst({
        where: {
          email
        }
      });
      if (existingUser) return status(401, { success: false, message: "User already exists" });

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

      return status(200, { success: true, token, user, message: "Register Success" });
    } catch (error) {
      console.error("Register error:", error);
      return status(500, { success: false, message: "Server error" });
    }
  }, {
    body: t.Object({
      name: t.String(),
      email: t.String(),
      password: t.String()
    }),
    response: {
      200: t.Object({
        success: t.Literal(true),
        message: t.String(),
        token: t.String(),
        user: t.Object({
          id: t.String(),
          name: t.String(),
          email: t.String(),
          plan: t.String(),
          analysisCount: t.Number(),
          lastAnalysisDate: t.Nullable(t.Date()),
          createdAt: t.Date(),
          updatedAt: t.Date(),
        }),
      }),
      401: t.Object({
        success: t.Literal(false),
        message: t.String(),
      }),
      500: t.Object({
        success: t.Literal(false),
        message: t.String(),
      }),
    },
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
  .get(
    "/me",
    async ({ userId, status, jwt }) => {
      try {
        const user = await client.user.findUnique({
          where: { id: userId as string },
          select: {
            id: true,
            name: true,
            email: true,
            plan: true,
            analysisCount: true,
            lastAnalysisDate: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        if (!user) {
          return status(404, { success: false, message: "User not found" });
        }

        const token = await jwt.sign({ id: user.id });

        return status(200, {
          success: true,
          token: token,
          message: "Fetch successful",
          user,
        });
      } catch (error) {
        console.error("Get user error:", error);
        return status(500, { success: false, message: "Server error" });
      }
    },
    {
      response: {
        200: t.Object({
          success: t.Literal(true),
          message: t.String(),
          token: t.String(),
          user: t.Object({
            id: t.String(),
            name: t.String(),
            email: t.String(),
            plan: t.String(),
            analysisCount: t.Number(),
            lastAnalysisDate: t.Nullable(t.Date()),
            createdAt: t.Date(),
            updatedAt: t.Date(),
          }),
        }),
        404: t.Object({
          success: t.Literal(false),
          message: t.String(),
        }),
        500: t.Object({
          success: t.Literal(false),
          message: t.String(),
        }),
      },
    },
  )
