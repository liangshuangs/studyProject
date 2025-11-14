import Fastify from 'fastify';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import subjectRoutes from './routes/subjects.js';
import courseRoutes from './routes/courses.js';
import lessonRoutes from './routes/lessons.js';
import adminRoutes from './routes/admin.js';
import aiRoutes from './routes/ai.js';

dotenv.config();

const app = Fastify({
  logger: true,
});

await app.register(cors, {
  origin: true,
});

app.get('/', async () => {
  return { status: 'ok', message: '学习网站 API 服务运行中' };
});

app.register(authRoutes, { prefix: '/auth' });
app.register(subjectRoutes, { prefix: '/subjects' });
app.register(courseRoutes, { prefix: '/courses' });
app.register(lessonRoutes, { prefix: '/lessons' });
app.register(adminRoutes, { prefix: '/admin' });
app.register(aiRoutes, { prefix: '/ai' });

const PORT = Number(process.env.PORT || 4000);
const HOST = '0.0.0.0';

try {
  await app.listen({ port: PORT, host: HOST });
  console.log(`🚀 API 服务启动成功: http://localhost:${PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
