import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const modelMap: Record<string, any> = {
  subjects: prisma.subject,
  grades: prisma.gradeLevel,
  courses: prisma.course,
  lessons: prisma.lesson,
  users: prisma.user,
  exercises: prisma.exercise,
};

const includeMap: Record<string, any> = {
  courses: {
    subject: true,
    gradeLevel: true,
    _count: { select: { lessons: true } },
  },
  lessons: {
    course: {
      include: {
        subject: true,
        gradeLevel: true,
      },
    },
  },
  exercises: {
    lesson: {
      include: {
        course: {
          include: {
            subject: true,
            gradeLevel: true,
          },
        },
      },
    },
  },
};

const SubjectSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
});

const GradeLevelSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
});

const CourseSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  subjectId: z.number().int().positive(),
  gradeLevelId: z.number().int().positive(),
});

const LessonSchema = z.object({
  courseId: z.number().int().positive(),
  order: z.number().int().positive(),
  title: z.string().min(1),
  content: z.string(),
});

const ExerciseSchema = z.object({
  lessonId: z.number().int().positive(),
  order: z.number().int().positive(),
  type: z.enum(['single_choice', 'multiple_choice', 'fill_blank']).default('fill_blank'),
  content: z.string().min(1),
  question: z.string().optional(),
  answer: z.string().optional(),
});

const UserUpdateSchema = z.object({
  email: z.string().email().optional(),
  username: z.string().min(2).optional(),
});

const schemaMap: Record<string, z.ZodSchema> = {
  subjects: SubjectSchema,
  grades: GradeLevelSchema,
  courses: CourseSchema,
  lessons: LessonSchema,
  exercises: ExerciseSchema,
};

export default async function adminRoutes(app: FastifyInstance) {
  app.get(
    '/:model',
    async (req: FastifyRequest<{ Params: { model: string }; Querystring: any }>, reply: FastifyReply) => {
      try {
        const { model } = req.params;
        const { page = 1, limit = 50, search, subjectId, gradeLevelId, courseId } = req.query;

        const prismaModel = modelMap[model];
        if (!prismaModel) {
          return reply.code(404).send({ error: 'Model not found' });
        }

        const skip = (Number(page) - 1) * Number(limit);
        const take = Number(limit);

        let where: any = {};
        if (search) {
          if (model === 'subjects' || model === 'grades') {
            where = {
              OR: [{ key: { contains: search } }, { name: { contains: search } }],
            };
          } else if (model === 'courses') {
            where = { title: { contains: search } };
          } else if (model === 'lessons') {
            where = { title: { contains: search } };
          } else if (model === 'exercises') {
            where = { content: { contains: search } };
          } else if (model === 'users') {
            where = {
              OR: [{ email: { contains: search } }, { username: { contains: search } }],
            };
          }
        }

        // 添加课程的学科和年级筛选
        if (model === 'courses') {
          if (subjectId && Number(subjectId) > 0) {
            where.subjectId = Number(subjectId);
          }
          if (gradeLevelId && Number(gradeLevelId) > 0) {
            where.gradeLevelId = Number(gradeLevelId);
          }
        }

        // 添加课节的筛选
        if (model === 'lessons') {
          if (courseId && Number(courseId) > 0) {
            where.courseId = Number(courseId);
          } else {
            // 如果指定了学科或年级，需要通过课程关联查询
            if ((subjectId && Number(subjectId) > 0) || (gradeLevelId && Number(gradeLevelId) > 0)) {
              where.course = {};
              if (subjectId && Number(subjectId) > 0) {
                where.course.subjectId = Number(subjectId);
              }
              if (gradeLevelId && Number(gradeLevelId) > 0) {
                where.course.gradeLevelId = Number(gradeLevelId);
              }
            }
          }
        }

        // 添加习题的筛选
        if (model === 'exercises') {
          const { lessonId } = req.query;
          if (lessonId && Number(lessonId) > 0) {
            where.lessonId = Number(lessonId);
          } else if (courseId || subjectId || gradeLevelId) {
            // 通过课节关联查询
            where.lesson = {};
            if (courseId && Number(courseId) > 0) {
              where.lesson.courseId = Number(courseId);
            }
            if ((subjectId && Number(subjectId) > 0) || (gradeLevelId && Number(gradeLevelId) > 0)) {
              where.lesson.course = {};
              if (subjectId && Number(subjectId) > 0) {
                where.lesson.course.subjectId = Number(subjectId);
              }
              if (gradeLevelId && Number(gradeLevelId) > 0) {
                where.lesson.course.gradeLevelId = Number(gradeLevelId);
              }
            }
          }
        }

        const [data, total] = await Promise.all([
          prismaModel.findMany({
            where,
            skip,
            take,
            include: includeMap[model],
            orderBy: { id: 'desc' },
          }),
          prismaModel.count({ where }),
        ]);

        return {
          data,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            totalPages: Math.ceil(total / Number(limit)),
          },
        };
      } catch (error) {
        app.log.error(error);
        return reply.code(500).send({ error: 'Server error' });
      }
    }
  );

  app.get(
    '/:model/:id',
    async (req: FastifyRequest<{ Params: { model: string; id: string } }>, reply: FastifyReply) => {
      try {
        const { model, id } = req.params;
        const prismaModel = modelMap[model];

        if (!prismaModel) {
          return reply.code(404).send({ error: 'Model not found' });
        }

        const data = await prismaModel.findUnique({
          where: { id: Number(id) },
          include: includeMap[model],
        });

        if (!data) {
          return reply.code(404).send({ error: 'Record not found' });
        }

        return data;
      } catch (error) {
        app.log.error(error);
        return reply.code(500).send({ error: 'Server error' });
      }
    }
  );

  app.post('/:model', async (req: FastifyRequest<{ Params: { model: string } }>, reply: FastifyReply) => {
    try {
      const { model } = req.params;
      const prismaModel = modelMap[model];
      const schema = schemaMap[model];

      if (!prismaModel) {
        return reply.code(404).send({ error: 'Model not found' });
      }

      if (!schema) {
        return reply.code(400).send({ error: 'Schema not defined' });
      }

      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: 'Validation failed', details: parsed.error.errors });
      }

      const data = await prismaModel.create({
        data: parsed.data,
        include: includeMap[model],
      });

      return data;
    } catch (error: any) {
      app.log.error(error);
      if (error.code === 'P2002') {
        return reply.code(409).send({ error: 'Unique constraint violation' });
      }
      return reply.code(500).send({ error: 'Server error' });
    }
  });

  app.put(
    '/:model/:id',
    async (req: FastifyRequest<{ Params: { model: string; id: string } }>, reply: FastifyReply) => {
      try {
        const { model, id } = req.params;
        const prismaModel = modelMap[model];
        const schema = model === 'users' ? UserUpdateSchema : schemaMap[model];

        if (!prismaModel) {
          return reply.code(404).send({ error: 'Model not found' });
        }

        if (!schema) {
          return reply.code(400).send({ error: 'Schema not defined' });
        }

        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: 'Validation failed', details: parsed.error.errors });
        }

        const data = await prismaModel.update({
          where: { id: Number(id) },
          data: parsed.data,
          include: includeMap[model],
        });

        return data;
      } catch (error: any) {
        app.log.error(error);
        if (error.code === 'P2002') {
          return reply.code(409).send({ error: 'Unique constraint violation' });
        }
        if (error.code === 'P2025') {
          return reply.code(404).send({ error: 'Record not found' });
        }
        return reply.code(500).send({ error: 'Server error' });
      }
    }
  );

  app.delete(
    '/:model/:id',
    async (req: FastifyRequest<{ Params: { model: string; id: string } }>, reply: FastifyReply) => {
      try {
        const { model, id } = req.params;
        const prismaModel = modelMap[model];

        if (!prismaModel) {
          return reply.code(404).send({ error: 'Model not found' });
        }

        await prismaModel.delete({
          where: { id: Number(id) },
        });

        return { success: true };
      } catch (error: any) {
        app.log.error(error);
        if (error.code === 'P2025') {
          return reply.code(404).send({ error: 'Record not found' });
        }
        if (error.code === 'P2003') {
          return reply.code(409).send({ error: 'Cannot delete: record has related data' });
        }
        return reply.code(500).send({ error: 'Server error' });
      }
    }
  );
}
