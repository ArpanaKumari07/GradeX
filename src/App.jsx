import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import Layout from './components/common/Layout'
import { PageLoader } from './components/common/Spinner'

// Lazy-loaded pages
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'))
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'))
const TeacherDoubtsPage = lazy(() => import('./pages/TeacherDoubtsPage'))
const StudentDoubtsPage = lazy(() => import('./pages/StudentDoubtsPage'))
const TeacherNoticesPage = lazy(() => import('./pages/TeacherNoticesPage'))
const StudentNoticesPage = lazy(() => import('./pages/StudentNoticesPage'))
const TeacherMarksPage = lazy(() => import('./pages/TeacherMarksPage'))
const StudentMarksPage = lazy(() => import('./pages/StudentMarksPage'))

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Teacher routes */}
              <Route
                path="/teacher"
                element={
                  <ProtectedRoute requiredRole="teacher">
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route path="dashboard" element={<TeacherDashboard />} />
                <Route path="doubts" element={<TeacherDoubtsPage />} />
                <Route path="notices" element={<TeacherNoticesPage />} />
                <Route path="marks" element={<TeacherMarksPage />} />
                <Route index element={<Navigate to="dashboard" replace />} />
              </Route>

              {/* Student routes */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute requiredRole="student">
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route path="dashboard" element={<StudentDashboard />} />
                <Route path="doubts" element={<StudentDoubtsPage />} />
                <Route path="notices" element={<StudentNoticesPage />} />
                <Route path="marks" element={<StudentMarksPage />} />
                <Route index element={<Navigate to="dashboard" replace />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
