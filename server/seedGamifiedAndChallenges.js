const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Question = require('./models/Question');
const Challenge = require('./models/Challenge');
const { professionalChallenges } = require('./data/professionalChallenges');

dotenv.config();

async function seedGamifiedAndChallenges() {
  console.log('====================================================');
  console.log('🌱 Seeding Professional Challenge Mode Bank');
  console.log('====================================================');

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/codecraft';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
  }

  // 1. Clear legacy items to maintain a strictly professional challenge bank
  await Challenge.deleteMany({});

  // 2. Upsert Professional Challenges
  console.log('\n[1] Upserting Professional Challenge Mode items...');
  for (const c of professionalChallenges) {
    await Challenge.findOneAndUpdate(
      { slug: c.slug },
      { $set: c },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`  ✓ [${c.challengeType.toUpperCase()}] ${c.title} (${c.uiDifficultyLabel})`);
  }

  const totalQuestions = await Question.countDocuments();
  const gamifiedCount = await Question.countDocuments({ isGamified: true });
  const totalChallenges = await Challenge.countDocuments();

  console.log('\n====================================================');
  console.log(`🎉 Total Curriculum Questions: ${totalQuestions} (${gamifiedCount} Scenario/Gamified)`);
  console.log(`🎉 Total Professional Challenges: ${totalChallenges}`);
  console.log('====================================================');

  return { totalQuestions, gamifiedCount, totalChallenges };
}

if (require.main === module) {
  seedGamifiedAndChallenges()
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Seeding Error:', err);
      process.exit(1);
    });
}

module.exports = { seedGamifiedAndChallenges };
