import { Elysia } from 'elysia';
import { cors } from '@elysia/cors';
import { authHandler } from './handler/auth-handler';
import { rankHandler } from './handler/rank-handler';
import { analysisHandler } from './handler/analysis-handler';

const app = new Elysia({ prefix: "/api/v1" });
const port = process.env.PORT!;

app.use(cors());

app.use(authHandler);
app.use(rankHandler);
app.use(analysisHandler);

app.get('/', () => "Hello World!");

app.listen({ port: port }, () => {
    console.log(`Elysia Server Running At http://localhost:${port}`);
});