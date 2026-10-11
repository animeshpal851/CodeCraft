const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Question = require('./models/Question');
const Quest = require('./models/Quest');
const Roadmap = require('./models/Roadmap');
const User = require('./models/User');
const { DEFAULT_STAGES } = require('./controllers/roadmapController');
const { professionalQuestions } = require('./data/professionalQuestions');
const { seedGamifiedAndChallenges } = require('./seedGamifiedAndChallenges');

dotenv.config();

const { dsaChallenges } = require('./data/dsaChallenges');

const questionsData = professionalQuestions;

async function seedComprehensive() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/codecraft';
  console.log(`[Seed] Connecting to MongoDB: ${mongoUri}`);
  await mongoose.connect(mongoUri);

  // 1. Seed Roadmaps for Python, Java, C++, C
  console.log('[Seed] Seeding Language Roadmaps...');
  await Roadmap.deleteMany({});
  const languages = ['Python', 'Java', 'C++', 'C'];
  for (const lang of languages) {
    await Roadmap.create({
      language: lang,
      stages: DEFAULT_STAGES,
    });
  }
  console.log(`[Seed] Successfully created roadmaps for: ${languages.join(', ')}`);

  // 2. Seed Questions
  console.log('[Seed] Seeding Questions collection...');
  await Question.deleteMany({});
  const dsaQuestionsToInsert = dsaChallenges.map((c, idx) => ({
    title: c.title,
    slug: c.slug,
    problemStatement: c.description,
    stage: c.category === 'Linked Lists' || c.category === 'Stacks & Queues' || c.category === 'Binary Trees & BST' || c.category === 'Hash Tables & Sets' ? 'Data Structures' : 'Algorithms',
    topic: c.category,
    difficulty: c.difficulty,
    order: 100 + idx,
    inputDescription: c.inputFormat,
    outputDescription: c.outputFormat,
    constraints: c.constraints,
    examples: c.examples,
    starterTemplates: c.starterCode,
    testCases: c.testCases.map((tc) => ({
      input: tc.input,
      expectedOutput: tc.output,
      isHidden: tc.isHidden,
    })),
    hints: c.hints.map((h) => ({
      level: h.level,
      title: `Hint ${h.level}`,
      content: h.text,
      pointDeduction: h.level * 25,
    })),
    basePoints: 100,
    isDSA: true,
    xpReward: c.xpReward || 100,
  }));
  const allQuestionsData = [...questionsData, ...dsaQuestionsToInsert];
  const insertedQuestions = await Question.insertMany(allQuestionsData);
  console.log(`[Seed] Inserted ${insertedQuestions.length} professional curriculum questions (including ${dsaQuestionsToInsert.length} DSA questions).`);

  // 3. Mirror into Quests collection for complete backward compatibility
  console.log('[Seed] Mirroring into Quests collection...');
  await Quest.deleteMany({});
  const questsToInsert = insertedQuestions.map((q, idx) => ({
    _id: q._id,
    learningMode: q.difficulty === 'Hard' ? 'understand-then-solve' : 'level',
    level: idx < 3 ? 1 : (idx < 7 ? 2 : (idx < 15 ? 3 : 4)),
    levelName: q.stage,
    tier: idx < 3 ? 1 : (idx < 7 ? 2 : (idx < 15 ? 3 : 4)),
    difficulty: q.difficulty,
    title: q.title,
    slug: q.slug,
    technicalTopic: q.topic,
    xpReward: q.xpReward || 50,
    coinReward: 10,
    order: q.order,
    storyLore: q.story || q.problemStatement,
    directSpec: q.problemStatement,
    formalSpec: {
      inputFormat: q.inputDescription,
      outputFormat: q.outputDescription,
      constraints: q.constraints,
      examples: q.examples,
    },
    starterTemplates: q.starterTemplates,
    testCases: q.testCases,
    hints: q.hints,
    guidedWorkflow: q.guidedWorkflow,
  }));
  await Quest.insertMany(questsToInsert);
  console.log(`[Seed] Mirrored ${questsToInsert.length} quests.`);

  // 4. Seed Professional Challenges
  await seedGamifiedAndChallenges();

  // 5. Seed Standard Users
  console.log('[Seed] Seeding default student and admin users...');
  await User.deleteMany({ email: { $in: ['student@codecraft.dev', 'admin@codecraft.dev'] } });

  const student = await User.create({
    username: 'IndieCoder',
    email: 'student@codecraft.dev',
    password: 'Password@123',
    currentLanguage: 'Python',
    selectedLanguages: ['Python', 'Java', 'C++', 'C'],
    currentStage: 'Programming Fundamentals',
    totalPoints: 100,
    questionsSolved: 1,
    solvedIndependently: 1,
    solvedWithHints: 0,
    dsaUnlocked: false,
    completedQuests: [insertedQuestions[0]._id],
  });

  const admin = await User.create({
    username: 'StaffEngineer',
    email: 'admin@codecraft.dev',
    password: 'Password@123',
    currentLanguage: 'Python',
    selectedLanguages: ['Python', 'Java', 'C++', 'C'],
    currentStage: 'Programming Fundamentals',
    totalPoints: 850,
    questionsSolved: 9,
    solvedIndependently: 7,
    solvedWithHints: 2,
    dsaUnlocked: true,
    completedQuests: insertedQuestions.slice(0, 9).map((q) => q._id),
  });

  console.log(`[Seed] Created student (${student.email}) and staff account (${admin.email})`);
  console.log('[Seed] Database initialization complete!');
  await mongoose.disconnect();
}

if (require.main === module) {
  seedComprehensive().catch((err) => {
    console.error('[Seed] Error:', err);
    process.exitCode = 1;
  });
}

module.exports = { seedComprehensive, questionsData };
