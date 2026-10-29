/**
 * CodeCraft — Secure Initial Administrator Bootstrap Script
 * Usage:
 *   ADMIN_EMAIL=admin@codecraft.edu ADMIN_PASSWORD=Admin@SecurePass2026 ADMIN_NAME="University Admin" node scripts/seedAdmin.js
 *
 * This provides a restricted, non-public, documented method to provision the initial super-admin.
 */

const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');
const { validatePasswordStrength } = require('../utils/tokenUtils');

dotenv.config();

async function seedAdmin() {
  console.log('====================================================');
  console.log('🛡️ CodeCraft: Initial Administrator Provisioning');
  console.log('====================================================');

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('❌ MONGODB_URI is not set in environment or server/.env');
    process.exit(1);
  }

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
  console.log('Connected to MongoDB Atlas.');

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@codecraft.edu').toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'CodeCraft@Admin2026';
  const adminName = process.env.ADMIN_NAME || 'University System Administrator';
  const adminUsername = adminEmail.split('@')[0];

  const passCheck = validatePasswordStrength(adminPassword);
  if (!passCheck.valid) {
    console.error(`❌ Admin password does not satisfy strong security requirements: ${passCheck.message}`);
    process.exit(1);
  }

  let adminUser = await User.findOne({ email: adminEmail });

  if (adminUser) {
    adminUser.fullName = adminName;
    adminUser.username = adminUsername;
    adminUser.role = 'admin';
    adminUser.isActive = true;
    adminUser.isVerified = true;
    adminUser.isApproved = true;
    adminUser.password = adminPassword; // Will be hashed by pre-save hook
    await adminUser.save();
    console.log(`✅ Existing administrator account [${adminEmail}] updated and secured.`);
  } else {
    adminUser = await User.create({
      fullName: adminName,
      username: adminUsername,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      isActive: true,
      isVerified: true,
      isApproved: true,
      level: 4,
      xp: 2500,
    });
    console.log(`✅ New super administrator account [${adminEmail}] successfully created.`);
  }

  console.log('----------------------------------------------------');
  console.log(`Email:    ${adminEmail}`);
  console.log(`Role:     ${adminUser.role}`);
  console.log(`Verified: ${adminUser.isVerified}`);
  console.log('----------------------------------------------------');
  console.log('🎉 Administrator provisioning complete. Exiting.');
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('❌ Admin seed failed:', err.message);
  process.exit(1);
});
