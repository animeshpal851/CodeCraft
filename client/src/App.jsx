import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute, TeacherRoute, AdminRoute } from './components/ProtectedRoute';

// Public & Landing Pages
import { WelcomeLanding } from './pages/WelcomeLanding';
import { HeroHome } from './pages/HeroHome';
import { CodeCraftApp } from './pages/CodeCraftApp';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

// Core Educational Platform Pages
import { Dashboard } from './pages/Dashboard';
import { Welcome } from './pages/Welcome';
import { Roadmap } from './pages/Roadmap';
import { TopicView } from './pages/TopicView';
import { Practice } from './pages/Practice';
import { Challenges } from './pages/Challenges';
import { DSAPage } from './pages/DSAPage';
import { ProgressAnalytics } from './pages/ProgressAnalytics';
import { Submissions } from './pages/Submissions';
import { QuestArena } from './pages/QuestArena';
import { UnderstandThenSolveArena } from './pages/UnderstandThenSolveArena';
import { ChooseLanguage } from './pages/ChooseLanguage';
import { Profile } from './pages/Profile';
import { Admin } from './pages/Admin';
import { TeacherDashboard } from './pages/TeacherDashboard';

// Legacy / Extended Feature Pages
import { DailyStreak } from './pages/DailyStreak';
import { HardChallenges } from './pages/HardChallenges';
import { WorldHub } from './pages/WorldHub';
import { Level1Adventure } from './pages/Level1Adventure';
import { DailyBattle } from './pages/DailyBattle';
import { HallOfCoders } from './pages/HallOfCoders';

// Authentication-aware Landing Route
const LandingRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa] dark:bg-[#0c0d0e]">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <WelcomeLanding />;
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#0c0d0e] text-neutral-900 dark:text-neutral-100 flex flex-col font-sans transition-colors duration-200">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public & Landing Routes */}
                <Route path="/" element={<LandingRoute />} />
                <Route path="/landing" element={<WelcomeLanding />} />
                <Route path="/hero" element={<HeroHome />} />
                <Route path="/codecraft" element={<CodeCraftApp />} />
                <Route path="/play" element={<CodeCraftApp />} />
                <Route path="/app" element={<CodeCraftApp />} />
                <Route path="/classic-landing" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Post-Login Welcome Experience */}
                <Route
                  path="/welcome"
                  element={
                    <ProtectedRoute>
                      <Welcome />
                    </ProtectedRoute>
                  }
                />

                {/* 1. Core Educational Platform Navigation */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/roadmap"
                  element={
                    <ProtectedRoute>
                      <Roadmap />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/roadmap/topic/:topicId"
                  element={
                    <ProtectedRoute>
                      <TopicView />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/practice"
                  element={
                    <ProtectedRoute>
                      <Practice />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/challenges"
                  element={
                    <ProtectedRoute>
                      <Challenges />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dsa"
                  element={
                    <ProtectedRoute>
                      <DSAPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/progress"
                  element={
                    <ProtectedRoute>
                      <ProgressAnalytics />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/submissions"
                  element={
                    <ProtectedRoute>
                      <Submissions />
                    </ProtectedRoute>
                  }
                />

                {/* 2. Problem Solver IDE & Arena */}
                <Route
                  path="/quest/:id"
                  element={
                    <ProtectedRoute>
                      <QuestArena />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/problem/:id"
                  element={
                    <ProtectedRoute>
                      <QuestArena />
                    </ProtectedRoute>
                  }
                />

                {/* 3. Hard Problem Mode (Understand-Then-Solve Scaffolding) */}
                <Route
                  path="/understand-solve/:id"
                  element={
                    <ProtectedRoute>
                      <UnderstandThenSolveArena />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hard-challenges"
                  element={
                    <ProtectedRoute>
                      <HardChallenges />
                    </ProtectedRoute>
                  }
                />

                {/* 4. Language Preferences & Account Profile */}
                <Route
                  path="/choose-language"
                  element={
                    <ProtectedRoute>
                      <ChooseLanguage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                {/* Legacy / Extended Modes */}
                <Route
                  path="/daily"
                  element={
                    <ProtectedRoute>
                      <DailyStreak />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hub"
                  element={
                    <ProtectedRoute>
                      <WorldHub />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/adventure"
                  element={
                    <ProtectedRoute>
                      <Level1Adventure />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/daily-battle"
                  element={
                    <ProtectedRoute>
                      <DailyBattle />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/hall-of-coders"
                  element={
                    <ProtectedRoute>
                      <HallOfCoders />
                    </ProtectedRoute>
                  }
                />

                {/* Teacher Faculty Routes */}
                <Route
                  path="/teacher"
                  element={
                    <TeacherRoute>
                      <TeacherDashboard />
                    </TeacherRoute>
                  }
                />
                <Route
                  path="/teacher/dashboard"
                  element={
                    <TeacherRoute>
                      <TeacherDashboard />
                    </TeacherRoute>
                  }
                />

                {/* Admin Route */}
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <Admin />
                    </AdminRoute>
                  }
                />

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </main>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
