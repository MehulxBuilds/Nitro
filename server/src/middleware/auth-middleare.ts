import { Elysia } from "elysia";
import { jwt } from "@elysia/jwt";

export const authMiddleware = new Elysia()
    .use(
        jwt({
            name: "jwt",
            secret: process.env.JWT_SECRET!,
            exp: "30d",
        })
    )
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
    });