import { Elysia } from 'elysia'
import { cors } from '@elysia/cors'
import { authRoutes } from './routes/auth-routes';
import { rankRoutes } from './routes/rank-routes';

const app = new Elysia({ prefix: "/api/v1" });

app.use(cors())

app.use(authRoutes);
app.use(rankRoutes);

app.listen(3000, () => {
    console.log(`Elysia Server Running At http://localhost:3000`);
});