import { FastifyInstance, FastifyRequest } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function lessonRoutes(app: FastifyInstance) {
  app.get('/:id', async (req: FastifyRequest<{ Params: { id: string } }>) => {
    try {
      const id = parseInt(req.params.id);

      const lesson = await prisma.lesson.findUnique({
        where: { id },
        include: {
          course: {
            include: {
              subject: true,
              gradeLevel: true,
            },
          },
        },
      });

      if (!lesson) {
        return { error: '课节不存在' };
      }

      return {
        id: lesson.id,
        order: lesson.order,
        title: lesson.title,
        content: lesson.content,
        course: {
          id: lesson.course.id,
          title: lesson.course.title,
          subject: {
            key: lesson.course.subject.key,
            name: lesson.course.subject.name,
          },
          gradeLevel: {
            key: lesson.course.gradeLevel.key,
            name: lesson.course.gradeLevel.name,
          },
        },
        createdAt: lesson.createdAt,
      };
    } catch (error) {
      app.log.error(error);
      throw error;
    }
  });

  app.get('/:id/exercises', async (req: FastifyRequest<{ Params: { id: string } }>) => {
    try {
      const lessonId = parseInt(req.params.id);

      const exercises = await prisma.exercise.findMany({
        where: { lessonId },
        orderBy: { order: 'asc' },
      });

      return exercises;
    } catch (error) {
      app.log.error(error);
      throw error;
    }
  });
}
