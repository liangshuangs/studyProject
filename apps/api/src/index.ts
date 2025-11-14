import Fastify from 'fastify';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import subjectRoutes from './routes/subjects.js';
import courseRoutes from './routes/courses.js';
import lessonRoutes from './routes/lessons.js';

dotenv.config();

const app = Fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
  },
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

const PORT = Number(process.env.PORT || 4000);
const HOST = '0.0.0.0';

try {
  await app.listen({ port: PORT, host: HOST });
  console.log(`🚀 API 服务启动成功: http://localhost:${PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
