import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthLayout } from './layouts/AuthLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ResourcePage } from './pages/ResourcePage';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { ResourceDetailPage } from './pages/ResourceDetailPage';
import { ModulePage } from './pages/ModulePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ForbiddenPage, NotFoundPage } from './pages/AccessPages';
import { LearningPage } from './pages/LearningPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } }
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/homework" element={<LearningPage feature="homework" />} />
              <Route path="/evaluations" element={<LearningPage feature="evaluations" />} />
              <Route path="/calendar" element={<LearningPage feature="calendar" />} />
              <Route path="/students/:id" element={<ResourceDetailPage collection="students" />} />
              <Route path="/teachers/:id" element={<ResourceDetailPage collection="teachers" />} />
              <Route path="/classes/:id" element={<ResourceDetailPage collection="classes" />} />
              {['students', 'teachers', 'classes', 'attendance', 'payments', 'messages'].map((collection) => <Route key={collection} path={`/${collection}`} element={<ResourcePage collection={collection} />} />)}
              {['users', 'analytics', 'early-warning', 'reports', 'staff', 'my-classes', 'grades', 'timetable', 'fee-plans', 'receipts', 'my-children', 'report-cards', 'absences', 'settings', 'school-settings', 'academic-years', 'audit-log', 'announcements', 'complaints', 'expenses', 'financial-reports', 'profile'].map((module) => <Route key={module} path={`/${module}`} element={<ModulePage module={module} />} />)}
            </Route>
          </Route>
          <Route path="/forbidden" element={<ForbiddenPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </QueryClientProvider>
  );
}

export default App;
