const http = require('http');
const mongoose = require('mongoose');
const axios = require('axios');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Load models
require('../models/Quest');
const User = require('../models/User');

// Load auth routes
app.use('/api/auth', require('../routes/authRoutes'));

async function runTest() {
  console.log('====================================================');
  console.log('🧪 Testing CodeCraft First-Time vs Returning User Flow');
  console.log('====================================================');

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/codecraft';
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(5098, resolve));
  const client = axios.create({ baseURL: 'http://127.0.0.1:5098' });

  const uniqueId = Date.now().toString().slice(-5);
  const testUser = {
    username: `testuser_${uniqueId}`,
    email: `firstlogin_${uniqueId}@codecraft.dev`,
    password: 'Password@123',
    confirmPassword: 'Password@123',
  };

  // Step 1: Initial Registration
  console.log('\n[1] Registering New User...');
  const regRes = await client.post('/api/auth/register', testUser);
  if (regRes.status !== 201) throw new Error('Registration failed');

  const registeredUser = await User.findOne({ email: testUser.email });
  if (registeredUser.isFirstLogin !== true) {
    throw new Error(`Expected isFirstLogin === true on registration, got: ${registeredUser.isFirstLogin}`);
  }
  if (registeredUser.loginCount !== 0) {
    throw new Error(`Expected loginCount === 0 on registration, got: ${registeredUser.loginCount}`);
  }
  console.log('  ✅ [PASS] Registered account created with isFirstLogin: true, loginCount: 0');

  // Step 2: First Successful Login
  console.log('\n[2] Executing First Successful Login...');
  const login1Res = await client.post('/api/auth/login', {
    email: testUser.email,
    password: testUser.password,
  });

  if (login1Res.status !== 200) throw new Error('Login 1 failed');
  if (login1Res.data.isFirstLogin !== true) {
    throw new Error(`Expected isFirstLogin === true on first login response, got: ${login1Res.data.isFirstLogin}`);
  }
  console.log('  ✅ [PASS] First login response returned isFirstLogin: true ("Welcome, <Username>!")');

  const token1 = login1Res.data.token;
  const userAfterLogin1 = await User.findOne({ email: testUser.email });
  if (userAfterLogin1.loginCount !== 1) {
    throw new Error(`Expected loginCount === 1 after first login, got: ${userAfterLogin1.loginCount}`);
  }
  if (!userAfterLogin1.firstLoginAt || !userAfterLogin1.lastLoginAt) {
    throw new Error('Expected firstLoginAt and lastLoginAt to be populated in MongoDB');
  }
  console.log('  ✅ [PASS] MongoDB updated firstLoginAt, lastLoginAt, and loginCount = 1');

  // Step 3: Complete First Login (Acknowledge First Welcome)
  console.log('\n[3] Marking First-Time Welcome Complete in MongoDB...');
  const completeRes = await client.post(
    '/api/auth/complete-first-login',
    {},
    { headers: { Authorization: `Bearer ${token1}` } }
  );

  if (completeRes.status !== 200 || completeRes.data.isFirstLogin !== false) {
    throw new Error(`Expected complete-first-login to return isFirstLogin: false, got: ${JSON.stringify(completeRes.data)}`);
  }

  const userAfterComplete = await User.findOne({ email: testUser.email });
  if (userAfterComplete.isFirstLogin !== false) {
    throw new Error(`Expected MongoDB isFirstLogin to be false, got: ${userAfterComplete.isFirstLogin}`);
  }
  console.log('  ✅ [PASS] MongoDB persistently stored isFirstLogin: false');

  // Step 4: Subsequent Login (Returning User)
  console.log('\n[4] Executing Subsequent Login (Returning User)...');
  const login2Res = await client.post('/api/auth/login', {
    email: testUser.email,
    password: testUser.password,
  });

  if (login2Res.status !== 200) throw new Error('Login 2 failed');
  if (login2Res.data.isFirstLogin !== false) {
    throw new Error(`Expected isFirstLogin === false on subsequent login, got: ${login2Res.data.isFirstLogin}`);
  }
  console.log('  ✅ [PASS] Returning login response returned isFirstLogin: false ("Welcome back, <Username>!")');

  const userAfterLogin2 = await User.findOne({ email: testUser.email });
  if (userAfterLogin2.loginCount !== 2) {
    throw new Error(`Expected loginCount === 2 on second login, got: ${userAfterLogin2.loginCount}`);
  }
  if (userAfterLogin2.isFirstLogin !== false) {
    throw new Error('Expected isFirstLogin to remain false in MongoDB');
  }
  console.log('  ✅ [PASS] MongoDB updated loginCount = 2 and preserved isFirstLogin: false');

  console.log('\n====================================================');
  console.log('🎉 ALL FIRST-TIME vs RETURNING USER TESTS PASSED!');
  console.log('====================================================');

  server.close();
  await mongoose.disconnect();
  process.exit(0);
}

runTest().catch((err) => {
  console.error('\n❌ Test Error:', err.response?.data || err.message);
  process.exit(1);
});
