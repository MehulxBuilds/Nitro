import 'dotenv/config';
import { Elysia } from 'elysia';
import { node } from '@elysia/node';
import { cors } from '@elysia/cors';
import { authHandler } from './handler/auth-handler';
import { rankHandler } from './handler/rank-handler';
import { analysisHandler } from './handler/analysis-handler';

const port = process.env.PORT!;

const app = new Elysia({ prefix: "/v1", adapter: node() })
    .use(cors({
        origin: ['http://localhost:3000'],
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
    }))
    .use(authHandler)
    .use(rankHandler)
    .use(analysisHandler)

export type App = typeof app;

app.listen({ port: port }, () => {
    console.log(`Elysia Server Running At http://localhost:${port}`);
});
