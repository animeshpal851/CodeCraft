const { seedComprehensive, questionsData } = require('./seedComprehensive');

if (require.main === module) {
  seedComprehensive().catch((error) => {
    console.error('[Seed] Failed:', error);
    process.exitCode = 1;
  });
}

module.exports = { seedDatabase: seedComprehensive, quests: questionsData };

