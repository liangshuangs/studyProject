import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import OpenAI from 'openai';

// 初始化DeepSeek客户端（兼容OpenAI接口）
const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
  baseURL: 'https://api.deepseek.com',
});

export default async function aiRoutes(app: FastifyInstance) {
  app.post(
    '/generate',
    async (req: FastifyRequest<{ Body: { prompt: string } }>, reply: FastifyReply) => {
      try {
        const { prompt } = req.body;

        if (!prompt) {
          return reply.code(400).send({ error: 'Prompt is required' });
        }

        // 检查API密钥是否配置
        if (!process.env.DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY === 'your-deepseek-api-key-here') {
          app.log.warn('DeepSeek API key not configured, using mock generation');
          // 如果没有配置API密钥，使用模拟生成
          const mockContent = generateMockContent(prompt);
          return { content: mockContent };
        }

        // 调用DeepSeek API生成内容
        app.log.info('Calling DeepSeek API...');
        const completion = await deepseek.chat.completions.create({
          model: 'deepseek-chat', // 使用免费的chat模型
          messages: [
            {
              role: 'system',
              content: '你是一位专业的教育内容创作者，擅长为不同学科和年级创作高质量的课程内容。请用中文回答，内容要详细、准确、易懂，适合学生学习。使用Markdown格式组织内容，包含适当的标题、列表和强调。'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 2000,
        });

        const generatedContent = completion.choices[0]?.message?.content || '';
        
        if (!generatedContent) {
          throw new Error('AI generated empty content');
        }

        app.log.info('DeepSeek API call successful');
        return { content: generatedContent };
      } catch (error: any) {
        app.log.error('AI generation error:', error);
        
        // 如果API调用失败，返回友好的错误信息
        if (error.status === 401) {
          return reply.code(500).send({ 
            error: 'API密钥无效，请检查DEEPSEEK_API_KEY配置' 
          });
        } else if (error.status === 429) {
          return reply.code(500).send({ 
            error: 'API调用频率超限，请稍后重试' 
          });
        }
        
        return reply.code(500).send({ 
          error: error.message || 'AI generation failed' 
        });
      }
    }
  );
}

// 模拟AI生成内容的函数（备用方案）
function generateMockContent(prompt: string): string {
  const courseTitleMatch = prompt.match(/课程名称：(.+)/);
  const subjectMatch = prompt.match(/学科：(.+)/);
  const gradeLevelMatch = prompt.match(/年级：(.+)/);
  const lessonTitleMatch = prompt.match(/课节标题：(.+)/);

  const courseTitle = courseTitleMatch ? courseTitleMatch[1].trim() : '未知课程';
  const subject = subjectMatch ? subjectMatch[1].trim() : '未知学科';
  const gradeLevel = gradeLevelMatch ? gradeLevelMatch[1].trim() : '未知年级';
  const lessonTitle = lessonTitleMatch ? lessonTitleMatch[1].trim() : '未知课节';

  return `# ${lessonTitle}

> ⚠️ 当前使用模拟内容。若要使用AI生成，请配置DEEPSEEK_API_KEY环境变量。

## 📚 学习目标

通过本课节的学习，学生将能够：
1. 掌握${lessonTitle}的核心概念和基础知识
2. 理解相关知识点的实际应用场景
3. 培养分析和解决问题的能力

## 🎯 重点知识点

### 知识点一
${lessonTitle}的基本定义和特征。这是${subject}学科${gradeLevel}阶段的重要内容。

### 知识点二
相关概念的理解和应用方法。需要学生通过实践来巩固理解。

### 知识点三
常见问题的分析思路和解决方案。培养学生的逻辑思维能力。

## 📖 详细讲解

### 一、引入
在学习${courseTitle}的过程中，${lessonTitle}是一个重要的组成部分。它不仅与之前学过的内容密切相关，还为后续学习打下基础。

### 二、核心内容
1. **基础概念**：首先我们需要理解什么是${lessonTitle}，它的定义是什么。
2. **特点分析**：${lessonTitle}具有以下几个显著特点...
3. **应用场景**：在实际生活和学习中，我们经常会遇到这样的情况...

### 三、深入理解
为了更好地掌握${lessonTitle}，我们需要从多个角度来思考和分析。通过对比、归纳、演绎等方法，逐步建立完整的知识体系。

## 💡 例题与练习

### 例题1
**题目**：请根据所学知识，分析以下案例...

**解析**：
- 第一步：理解题目要求
- 第二步：确定解题思路
- 第三步：具体解答过程
- 第四步：验证答案

**答案**：通过以上分析，我们可以得出结论...

### 练习题
1. 基础练习：...
2. 提高练习：...
3. 拓展思考：...

## 📝 小结

通过本课节的学习，我们掌握了${lessonTitle}的相关知识。主要内容包括：

1. ✅ 理解了${lessonTitle}的基本概念
2. ✅ 掌握了核心知识点和应用方法
3. ✅ 通过例题练习巩固了所学内容

**学习建议**：
- 及时复习，巩固记忆
- 多做练习，熟能生巧
- 联系实际，活学活用

---

💪 继续加油，祝学习进步！`;
}
