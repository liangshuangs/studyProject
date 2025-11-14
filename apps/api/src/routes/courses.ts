import { FastifyInstance, FastifyRequest } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CourseQuery {
  subject?: string;
  grade?: string;
}

export default async function courseRoutes(app: FastifyInstance) {
  app.get('/', async (req: FastifyRequest<{ Querystring: CourseQuery }>) => {
    try {
      const { subject, grade } = req.query;

      const where: any = {};

      if (subject) {
        const subjectRecord = await prisma.subject.findUnique({
          where: { key: subject },
        });
        if (subjectRecord) {
          where.subjectId = subjectRecord.id;
        }
      }

      if (grade) {
        const gradeRecord = await prisma.gradeLevel.findUnique({
          where: { key: grade },
        });
        if (gradeRecord) {
          where.gradeLevelId = gradeRecord.id;
        }
      }

      const courses = await prisma.course.findMany({
        where,
        include: {
          subject: true,
          gradeLevel: true,
          _count: {
            select: { lessons: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return courses.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        subject: {
          key: c.subject.key,
          name: c.subject.name,
        },
        gradeLevel: {
          key: c.gradeLevel.key,
          name: c.gradeLevel.name,
        },
        lessonCount: c._count.lessons,
        createdAt: c.createdAt,
      }));
    } catch (error) {
      app.log.error(error);
      throw error;
    }
  });

  app.get('/:id', async (req: FastifyRequest<{ Params: { id: string } }>) => {
    try {
      const id = parseInt(req.params.id);

      const course = await prisma.course.findUnique({
        where: { id },
        include: {
          subject: true,
          gradeLevel: true,
          lessons: {
            orderBy: { order: 'asc' },
            select: {
              id: true,
              order: true,
              title: true,
            },
          },
        },
      });

      if (!course) {
        return { error: '课程不存在' };
      }

      return {
        id: course.id,
        title: course.title,
        description: course.description,
        subject: {
          key: course.subject.key,
          name: course.subject.name,
        },
        gradeLevel: {
          key: course.gradeLevel.key,
          name: course.gradeLevel.name,
        },
        lessons: course.lessons,
        createdAt: course.createdAt,
      };
    } catch (error) {
      app.log.error(error);
      throw error;
    }
  });
}
