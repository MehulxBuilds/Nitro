import { Elysia } from 'elysia'
import { cors } from '@elysia/cors'
import { authHandler } from './handler/auth-handler';
import { rankHandler } from './handler/rank-handler';
import { analysisHandler } from './handler/analysis-handler';

const app = new Elysia({ prefix: "/api/v1" });

app.use(cors())

app.use(authHandler);
app.use(rankHandler);
app.use(analysisHandler);

app.listen(3000, () => {
    console.log(`Elysia Server Running At http://localhost:3000`);
});