import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function subjectRoutes(app: FastifyInstance) {
  app.get('/', async () => {
    try {
      const subjects = await prisma.subject.findMany({
        orderBy: { id: 'asc' },
      });

      return subjects.map((s) => ({
        id: s.id,
        key: s.key,
        name: s.name,
      }));
    } catch (error) {
      app.log.error(error);
      throw error;
    }
  });

  app.get('/grades', async () => {
    try {
      const grades = await prisma.gradeLevel.findMany({
        orderBy: { id: 'asc' },
      });

      return grades.map((g) => ({
        id: g.id,
        key: g.key,
        name: g.name,
      }));
    } catch (error) {
      app.log.error(error);
      throw error;
    }
  });
}
