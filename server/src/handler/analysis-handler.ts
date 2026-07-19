import jwt from "@elysia/jwt";
import { Elysia, t } from "elysia";

export const analysisHandler = new Elysia({ prefix: "/analyse" })
    .use(
        jwt({
            name: "jwt",
            secret: process.env.JWT_SECRET!,
            exp: "30d"
        })
    );;

