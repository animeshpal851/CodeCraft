/**
 * CodeCraft — Secure Student & Teacher Authentication and RBAC Test Suite
 */

const http = require('http');
const mongoose = require('mongoose');
const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

process.env.NODE_ENV = 'test'; // Disables rate-limit lockouts during test

const app = require('../server');
const User = require('../models/User');
const Course = require('../models/Course');
const Section = require('../models/Section');
const Assignment = require('../models/Assignment');

async function runTestSuite() {
  console.log('================================================================');
  console.log('🛡️ CodeCraft: Secure Authentication & RBAC Test Suite');
  console.log('================================================================\n');

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
  }

  const TEST_PORT = 5088;
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(TEST_PORT, resolve));
  const client = axios.create({ baseURL: `http://127.0.0.1:${TEST_PORT}`, validateStatus: () => true });

  let passed = 0;
  let failed = 0;

  function assert(condition, title, errorDetail) {
    if (condition) {
      console.log(`  ✅ [PASS] ${title}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${title}`);
      if (errorDetail) console.error('     Detail:', errorDetail);
      failed++;
    }
  }

  try {
    const timestamp = Date.now().toString().slice(-6);

    // ----------------------------------------------------------------
    // [1] Student Registration & Privilege Escalation Prevention
    // ----------------------------------------------------------------
    console.log('[1] Testing Student Signup & Privilege Escalation Prevention...');

    // Attempting privilege escalation: passing role: 'admin' and role: 'teacher'
    const studentEmail = `student_${timestamp}@codecraft.edu`;
    const regRes = await client.post('/api/auth/signup', {
      fullName: 'Alice Student',
      username: `student_${timestamp}`,
      email: studentEmail,
      password: 'SecurePass@2026',
      confirmPassword: 'SecurePass@2026',
      role: 'admin', // Malicious input
    });

    assert(regRes.status === 201, '1a. Student registered successfully (201)', regRes.data);
    assert(regRes.data.user?.role === 'student', '1b. Role escalation prevented: user role is strictly "student"', regRes.data.user);
    assert(regRes.data.token, '1c. Issued JWT token upon registration');

    // Test weak password rejection
    const weakPassRes = await client.post('/api/auth/signup', {
      fullName: 'Weak Password User',
      username: `weak_${timestamp}`,
      email: `weak_${timestamp}@codecraft.edu`,
      password: 'password',
      confirmPassword: 'password',
    });
    assert(weakPassRes.status === 400 && weakPassRes.data.message.includes('Password'), '1d. Rejected weak password without special chars/numbers/uppercase');

    // Test duplicate email rejection
    const dupEmailRes = await client.post('/api/auth/signup', {
      fullName: 'Duplicate Email User',
      username: `dup_${timestamp}`,
      email: studentEmail.toUpperCase(), // Test case insensitivity
      password: 'SecurePass@2026',
      confirmPassword: 'SecurePass@2026',
    });
    assert(dupEmailRes.status === 400 && dupEmailRes.data.message.includes('already exists'), '1e. Duplicate email prevented (case-insensitive)');

    // ----------------------------------------------------------------
    // [2] Email Verification Flow
    // ----------------------------------------------------------------
    console.log('\n[2] Testing Email Verification Flow...');
    const otp = regRes.data.devVerificationOtp;
    if (otp) {
      // Test invalid verification code
      const invalidVerifyRes = await client.post('/api/auth/verify-email', {
        email: studentEmail,
        otp: '000000',
      });
      assert(invalidVerifyRes.status === 400, '2a. Rejected invalid verification code');

      // Test valid verification code
      const validVerifyRes = await client.post('/api/auth/verify-email', {
        email: studentEmail,
        otp: otp,
      });
      assert(validVerifyRes.status === 200 && validVerifyRes.data.success, '2b. Email verified successfully with valid OTP');
    } else {
      console.log('  ℹ️ [SKIP] OTP verification check (auto-verified mode)');
    }

    // ----------------------------------------------------------------
    // [3] Student Login & Generic Credentials Error (Anti-Enumeration)
    // ----------------------------------------------------------------
    console.log('\n[3] Testing Student Login & Anti-Enumeration Protections...');

    // Successful login
    const loginRes = await client.post('/api/auth/login', {
      email: studentEmail,
      password: 'SecurePass@2026',
      rememberMe: true,
    });
    assert(loginRes.status === 200 && loginRes.data.token, '3a. Student logged in successfully');
    const studentToken = loginRes.data.token;
    const studentId = loginRes.data.user._id;

    // Bad password -> generic error
    const badPassRes = await client.post('/api/auth/login', {
      email: studentEmail,
      password: 'WrongPassword@123',
    });
    assert(badPassRes.status === 401 && badPassRes.data.message.includes('Invalid credentials'), '3b. Bad password rejected with generic error (no account enumeration)');

    // Non-existent email -> same generic error
    const nonExistentRes = await client.post('/api/auth/login', {
      email: 'nonexistent_account_xyz@codecraft.edu',
      password: 'SecurePass@2026',
    });
    assert(nonExistentRes.status === 401 && nonExistentRes.data.message.includes('Invalid credentials'), '3c. Non-existent email rejected with identical generic error');

    // ----------------------------------------------------------------
    // [4] Password Recovery (Forgot & Reset Password) Flow
    // ----------------------------------------------------------------
    console.log('\n[4] Testing Password Recovery Flow...');

    const forgotRes = await client.post('/api/auth/forgot-password', {
      email: studentEmail,
    });
    assert(forgotRes.status === 200, '4a. Forgot password request handled safely (generic notice)');
    const resetOtp = forgotRes.data.devResetOtp;

    if (resetOtp) {
      // Reset password with new valid password
      const resetRes = await client.post('/api/auth/reset-password', {
        email: studentEmail,
        otp: resetOtp,
        password: 'BrandNewPass@2026',
        confirmPassword: 'BrandNewPass@2026',
      });
      assert(resetRes.status === 200 && resetRes.data.success, '4b. Password reset successfully with OTP');

      // Attempt token reuse (MUST FAIL!)
      const reuseRes = await client.post('/api/auth/reset-password', {
        email: studentEmail,
        otp: resetOtp,
        password: 'AnotherPass@2026',
        confirmPassword: 'AnotherPass@2026',
      });
      assert(reuseRes.status === 400, '4c. Reset token is single-use and rejected on reuse');

      // Login with newly reset password
      const newLoginRes = await client.post('/api/auth/login', {
        email: studentEmail,
        password: 'BrandNewPass@2026',
      });
      assert(newLoginRes.status === 200, '4d. Logged in successfully with new password');
    }

    // ----------------------------------------------------------------
    // [5] University Administrator & Teacher Provisioning
    // ----------------------------------------------------------------
    console.log('\n[5] Testing University Admin & Teacher Provisioning...');

    // Login as Admin (provisioned by seed:admin)
    const adminLoginRes = await client.post('/api/auth/login', {
      email: 'admin@codecraft.edu',
      password: process.env.ADMIN_PASSWORD || 'CodeCraft@Admin2026',
    });
    assert(adminLoginRes.status === 200 && adminLoginRes.data.user.role === 'admin', '5a. Super Administrator logged in');
    const adminToken = adminLoginRes.data.token;

    // Admin provisions Teacher 1
    const teacher1Email = `prof_alan_${timestamp}@codecraft.edu`;
    const provRes1 = await client.post(
      '/api/admin/teachers/provision',
      {
        fullName: 'Prof. Alan Turing',
        email: teacher1Email,
        password: 'FacultyPass@2026',
        department: 'Computer Science',
        facultyId: `FAC-${timestamp}-1`,
      },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(provRes1.status === 201 && provRes1.data.teacher.role === 'teacher', '5b. Admin provisioned Teacher 1 account successfully');
    const teacher1Id = provRes1.data.teacher._id;

    // Admin provisions Teacher 2 (for multi-tenant section isolation testing)
    const teacher2Email = `prof_ada_${timestamp}@codecraft.edu`;
    const provRes2 = await client.post(
      '/api/admin/teachers/provision',
      {
        fullName: 'Prof. Ada Lovelace',
        email: teacher2Email,
        password: 'FacultyPass@2026',
        department: 'Software Engineering',
        facultyId: `FAC-${timestamp}-2`,
      },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(provRes2.status === 201, '5c. Admin provisioned Teacher 2 account successfully');
    const teacher2Id = provRes2.data.teacher._id;

    // Teacher 1 Login
    const t1LoginRes = await client.post('/api/auth/login', {
      email: teacher1Email,
      password: 'FacultyPass@2026',
    });
    assert(t1LoginRes.status === 200 && t1LoginRes.data.role === 'teacher', '5d. Teacher 1 logged in successfully and returned role: "teacher"');
    const teacher1Token = t1LoginRes.data.token;

    // Teacher 2 Login
    const t2LoginRes = await client.post('/api/auth/login', {
      email: teacher2Email,
      password: 'FacultyPass@2026',
    });
    const teacher2Token = t2LoginRes.data.token;

    // Unapproved teacher test: create teacher with isApproved: false
    const pendingTeacher = await User.create({
      fullName: 'Prof. Pending',
      username: `pending_${timestamp}`,
      email: `pending_${timestamp}@codecraft.edu`,
      password: 'FacultyPass@2026',
      role: 'teacher',
      isApproved: false,
    });
    const pendingLoginRes = await client.post('/api/auth/login', {
      email: pendingTeacher.email,
      password: 'FacultyPass@2026',
    });
    assert(pendingLoginRes.status === 403 && pendingLoginRes.data.message.includes('pending'), '5e. Unapproved teacher login rejected with 403 pending approval');

    // ----------------------------------------------------------------
    // [6] Role-Based Access Control (RBAC) Enforcement
    // ----------------------------------------------------------------
    console.log('\n[6] Testing Role-Based Access Control (RBAC) Protections...');

    // Student -> Admin endpoint (MUST BE 403)
    const sToAdmin = await client.get('/api/admin/stats', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(sToAdmin.status === 403, '6a. Student denied access to Admin stats (403 Forbidden)');

    // Student -> Teacher endpoint (MUST BE 403)
    const sToTeacher = await client.get('/api/teacher/dashboard', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(sToTeacher.status === 403, '6b. Student denied access to Teacher dashboard (403 Forbidden)');

    // Teacher -> Admin endpoint (MUST BE 403)
    const tToAdmin = await client.get('/api/admin/stats', {
      headers: { Authorization: `Bearer ${teacher1Token}` },
    });
    assert(tToAdmin.status === 403, '6c. Teacher denied access to Admin stats (403 Forbidden)');

    // Teacher -> Teacher endpoint (MUST BE 200)
    const tToTeacher = await client.get('/api/teacher/dashboard', {
      headers: { Authorization: `Bearer ${teacher1Token}` },
    });
    assert(tToTeacher.status === 200, '6d. Authorized Teacher granted access to Teacher dashboard (200 OK)');

    // Admin -> Admin endpoint (MUST BE 200)
    const aToAdmin = await client.get('/api/admin/stats', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(aToAdmin.status === 200, '6e. Authorized Admin granted access to Admin stats (200 OK)');

    // ----------------------------------------------------------------
    // [7] Course Management, Section Isolation & Assignment Scoping
    // ----------------------------------------------------------------
    console.log('\n[7] Testing Course Management & Cross-Teacher Section Isolation...');

    // Admin creates Course
    const courseRes = await client.post(
      '/api/admin/courses',
      {
        code: `CS${timestamp.slice(-3)}`,
        title: 'Data Structures & Algorithms in Python',
        department: 'Computer Science',
      },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(courseRes.status === 201, '7a. Admin created Course successfully');
    const courseId = courseRes.data.course._id;

    // Admin creates Section 1 assigned to Teacher 1
    const sec1Res = await client.post(
      '/api/admin/sections',
      {
        name: 'Section A - Algorithms',
        courseId,
        instructorId: teacher1Id,
        term: 'Fall 2026',
      },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(sec1Res.status === 201, '7b. Admin created Section 1 assigned to Teacher 1');
    const section1Id = sec1Res.data.section._id;

    // Admin enrolls student into Section 1
    const enrollRes = await client.post(
      `/api/admin/sections/${section1Id}/enroll`,
      { studentIds: [studentId] },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(enrollRes.status === 200, '7c. Admin enrolled Student into Section 1');

    // Teacher 1 creates Assignment for Section 1
    const assignRes = await client.post(
      '/api/teacher/assignments',
      {
        title: 'Project 1: Python Recursion Quest',
        description: 'Complete the recursion challenges',
        sectionId: section1Id,
        maxScore: 100,
      },
      { headers: { Authorization: `Bearer ${teacher1Token}` } }
    );
    assert(assignRes.status === 201, '7d. Teacher 1 created assignment for their section');
    const assignmentId = assignRes.data.assignment._id;

    // CROSS-TENANT SECTION ISOLATION TEST:
    // Teacher 2 attempts to create an assignment in Teacher 1's section (MUST BE 403!)
    const crossTeacherAssign = await client.post(
      '/api/teacher/assignments',
      {
        title: 'Unauthorized Assignment',
        sectionId: section1Id,
        maxScore: 50,
      },
      { headers: { Authorization: `Bearer ${teacher2Token}` } }
    );
    assert(crossTeacherAssign.status === 403, '7e. Section Isolation: Teacher 2 denied from creating assignment in Teacher 1 section (403 Forbidden)');

    // Teacher 2 attempts to inspect Teacher 1's section roster (MUST BE 403!)
    const crossTeacherRoster = await client.get(
      `/api/teacher/sections/${section1Id}`,
      { headers: { Authorization: `Bearer ${teacher2Token}` } }
    );
    assert(crossTeacherRoster.status === 403, '7f. Section Isolation: Teacher 2 denied from viewing Teacher 1 section roster (403 Forbidden)');

    // Student accesses enrolled assignments
    const sAssignRes = await client.get('/api/student/assignments', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(sAssignRes.status === 200 && sAssignRes.data.assignments.length >= 1, '7g. Enrolled student can see Section 1 assignments');

    // Student submits assignment
    const submitRes = await client.post(
      `/api/student/assignments/${assignmentId}/submit`,
      { code: 'def solve(): return 42', language: 'python' },
      { headers: { Authorization: `Bearer ${studentToken}` } }
    );
    assert(submitRes.status === 200, '7h. Student submitted assignment solution');
    const submissionId = submitRes.data.submission._id;

    // Teacher 1 grades submission
    const gradeRes = await client.put(
      `/api/teacher/submissions/${submissionId}/grade`,
      { score: 95, feedback: 'Excellent recursive base condition implementation!' },
      { headers: { Authorization: `Bearer ${teacher1Token}` } }
    );
    assert(gradeRes.status === 200 && gradeRes.data.submission.score === 95, '7i. Teacher 1 graded student submission with feedback');

    // ----------------------------------------------------------------
    // [8] Account Deactivation & Immediate Token Revocation
    // ----------------------------------------------------------------
    console.log('\n[8] Testing Account Deactivation & Access Revocation...');

    // Admin deactivates Student account
    const deactRes = await client.put(
      `/api/admin/users/${studentId}/status`,
      {},
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(deactRes.status === 200 && deactRes.data.user.isActive === false, '8a. Admin deactivated student account');

    // Student's previously issued token must immediately be rejected (403)
    const revokedCheck = await client.get('/api/auth/me', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(revokedCheck.status === 403, '8b. Deactivated student token immediately revoked (403 Forbidden)');

    // Deactivated student cannot log in
    const deactLogin = await client.post('/api/auth/login', {
      email: studentEmail,
      password: 'BrandNewPass@2026',
    });
    assert(deactLogin.status === 403 && deactLogin.data.message.includes('deactivated'), '8c. Deactivated student cannot log in (403)');

    // Reactivate student account
    const reactRes = await client.put(
      `/api/admin/users/${studentId}/status`,
      {},
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(reactRes.status === 200 && reactRes.data.user.isActive === true, '8d. Admin reactivated student account');

    // ----------------------------------------------------------------
    // [9] Logout & Session Cookie Invalidation
    // ----------------------------------------------------------------
    console.log('\n[9] Testing Logout Endpoint...');
    const logoutRes = await client.post('/api/auth/logout');
    assert(logoutRes.status === 200 && logoutRes.data.success, '9a. Logout endpoint cleared session');

    // ----------------------------------------------------------------
    // SUMMARY
    // ----------------------------------------------------------------
    console.log('\n================================================================');
    console.log(`📊 Auth & RBAC Test Suite Completed: ${passed} Passed, ${failed} Failed`);
    console.log('================================================================');

    server.close();
    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('💥 Fatal test error:', err);
    server.close();
    process.exit(1);
  }
}

runTestSuite();
