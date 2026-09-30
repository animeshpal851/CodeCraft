const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Quest = require('../models/Quest');

dotenv.config();

async function checkQuests() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codecraft_db?directConnection=true';
  await mongoose.connect(mongoUri);
  const all = await Quest.find({});
  console.log('Quests in DB count:', all.length);
  all.forEach((q, i) => console.log(`${i + 1}: ${q.title} (_id: ${q._id})`));
  process.exit(0);
}

checkQuests();
