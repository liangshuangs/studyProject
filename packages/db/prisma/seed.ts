import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始填充种子数据...');

  const subjects = [
    { key: 'english', name: '英语' },
    { key: 'chinese', name: '语文' },
    { key: 'math', name: '数学' },
  ];

  const grades = [
    { key: 'primary', name: '小学' },
    { key: 'middle', name: '初中' },
    { key: 'high', name: '高中' },
  ];

  console.log('创建学科...');
  for (const subject of subjects) {
    await prisma.subject.upsert({
      where: { key: subject.key },
      update: {},
      create: subject,
    });
  }

  console.log('创建年级...');
  for (const grade of grades) {
    await prisma.gradeLevel.upsert({
      where: { key: grade.key },
      update: {},
      create: grade,
    });
  }

  console.log('创建示例课程...');
  
  const englishPrimary = await prisma.course.upsert({
    where: {
      title_subjectId_gradeLevelId: {
        title: '小学英语入门',
        subjectId: 1,
        gradeLevelId: 1,
      },
    },
    update: {},
    create: {
      title: '小学英语入门',
      description: '适合小学生的英语基础课程，从字母和简单单词开始学习。',
      subjectId: 1,
      gradeLevelId: 1,
    },
  });

  await prisma.lesson.createMany({
    data: [
      {
        courseId: englishPrimary.id,
        order: 1,
        title: '字母 A-G',
        content: '学习英文字母 A 到 G 的发音和书写。\n\n- A: Apple (苹果)\n- B: Ball (球)\n- C: Cat (猫)\n- D: Dog (狗)\n- E: Elephant (大象)\n- F: Fish (鱼)\n- G: Grape (葡萄)',
      },
      {
        courseId: englishPrimary.id,
        order: 2,
        title: '字母 H-N',
        content: '学习英文字母 H 到 N 的发音和书写。\n\n- H: House (房子)\n- I: Ice cream (冰淇淋)\n- J: Juice (果汁)\n- K: Kite (风筝)\n- L: Lion (狮子)\n- M: Monkey (猴子)\n- N: Nose (鼻子)',
      },
      {
        courseId: englishPrimary.id,
        order: 3,
        title: '字母 O-Z',
        content: '学习英文字母 O 到 Z 的发音和书写。\n\n- O: Orange (橙子)\n- P: Pig (猪)\n- Q: Queen (女王)\n- R: Rabbit (兔子)\n- S: Sun (太阳)\n- T: Tiger (老虎)\n- U: Umbrella (雨伞)\n- V: Violin (小提琴)\n- W: Water (水)\n- X: Xylophone (木琴)\n- Y: Yellow (黄色)\n- Z: Zebra (斑马)',
      },
    ],
  });

  const mathMiddle = await prisma.course.upsert({
    where: {
      title_subjectId_gradeLevelId: {
        title: '初中数学基础',
        subjectId: 3,
        gradeLevelId: 2,
      },
    },
    update: {},
    create: {
      title: '初中数学基础',
      description: '初中数学核心概念，包括代数、几何基础知识。',
      subjectId: 3,
      gradeLevelId: 2,
    },
  });

  await prisma.lesson.createMany({
    data: [
      {
        courseId: mathMiddle.id,
        order: 1,
        title: '有理数',
        content: '## 有理数\n\n有理数包括：\n- 正整数\n- 负整数\n- 零\n- 正分数\n- 负分数\n\n### 数轴\n数轴是用来表示有理数的直线，原点表示 0，右边为正数，左边为负数。',
      },
      {
        courseId: mathMiddle.id,
        order: 2,
        title: '代数式',
        content: '## 代数式\n\n代数式是由数字、字母和运算符号组成的式子。\n\n### 例子\n- 2x + 3\n- 5a - 4b + 7\n- x² + 2xy + y²\n\n### 求值\n当已知字母的值时，可以计算代数式的值。',
      },
    ],
  });

  const chineseHigh = await prisma.course.upsert({
    where: {
      title_subjectId_gradeLevelId: {
        title: '高中语文古诗词',
        subjectId: 2,
        gradeLevelId: 3,
      },
    },
    update: {},
    create: {
      title: '高中语文古诗词',
      description: '高中必背古诗词鉴赏与分析。',
      subjectId: 2,
      gradeLevelId: 3,
    },
  });

  await prisma.lesson.createMany({
    data: [
      {
        courseId: chineseHigh.id,
        order: 1,
        title: '静夜思 - 李白',
        content: '## 静夜思\n**作者：李白**\n\n床前明月光，\n疑是地上霜。\n举头望明月，\n低头思故乡。\n\n### 赏析\n这首诗表达了诗人在静夜中思念故乡的情感。通过"明月"这一意象，将天上人间、异乡故土联系起来。',
      },
      {
        courseId: chineseHigh.id,
        order: 2,
        title: '登高 - 杜甫',
        content: '## 登高\n**作者：杜甫**\n\n风急天高猿啸哀，\n渚清沙白鸟飞回。\n无边落木萧萧下，\n不尽长江滚滚来。\n\n### 赏析\n这首诗描绘了秋天登高所见的景象，表达了诗人感时伤怀、忧国忧民的情怀。',
      },
    ],
  });

  console.log('种子数据填充完成！');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
