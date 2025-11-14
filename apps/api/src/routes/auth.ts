import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

const RegisterSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  username: z.string().min(2, '用户名至少2个字符'),
  password: z.string().min(6, '密码至少6个字符'),
});

const LoginSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(6, '密码至少6个字符'),
});

export default async function authRoutes(app: FastifyInstance) {
  app.post('/register', async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      const parsed = RegisterSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return reply.code(400).send({
          error: '输入数据不合法',
          details: parsed.error.errors,
        });
      }

      const { email, username, password } = parsed.data;

      const existing = await prisma.user.findUnique({
        where: { email },
      });

      if (existing) {
        return reply.code(409).send({ error: '该邮箱已被注册' });
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const user = await prisma.user.create({
        data: {
          email,
          username,
          passwordHash,
        },
      });

      return {
        id: user.id,
        email: user.email,
        username: user.username,
        createdAt: user.createdAt,
      };
    } catch (error) {
      app.log.error(error);
      return reply.code(500).send({ error: '服务器错误' });
    }
  });

  app.post('/login', async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      const parsed = LoginSchema.safeParse(req.body);

      if (!parsed.success) {
        return reply.code(400).send({
          error: '输入数据不合法',
          details: parsed.error.errors,
        });
      }

      const { email, password } = parsed.data;

      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return reply.code(401).send({ error: '邮箱或密码错误' });
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);

      if (!isValid) {
        return reply.code(401).send({ error: '邮箱或密码错误' });
      }

      const token = jwt.sign({ sub: user.id }, JWT_SECRET, {
        expiresIn: '7d',
      });

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
        },
      };
    } catch (error) {
      app.log.error(error);
      return reply.code(500).send({ error: '服务器错误' });
    }
  });
}
