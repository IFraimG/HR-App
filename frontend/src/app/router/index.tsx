import { createBrowserRouter, Navigate, RouterProvider, useLocation } from 'react-router-dom';
import { useAuth } from '@features/auth/useAuth';
import { LoginPage } from '@pages/auth/LoginPage';
import { RegisterPage } from '@pages/auth/RegisterPage';
import { VacanciesListPage } from '@pages/candidate/VacanciesListPage';
import { VacancyDetailsPage } from '@pages/candidate/vacancy-details-page/VacancyDetailsPage';
import { CandidateTestPage } from '@pages/candidate/candidate-test-page/CandidateTestPage';
import { MyResumesPage } from '@pages/candidate/my-resumes-page/MyResumesPage';
import { CreateResumePage } from '@pages/candidate/CreateResumePage';
import { ResumeEditPage } from '@pages/candidate/resume-edit-page/ResumeEditPage';
import { MyApplicationsPage } from '@pages/candidate/MyApplicationsPage';
import { CandidateSettingsPage } from '@pages/candidate/candidate-settings-page/CandidateSettingsPage';
import { CandidateFavoriteVacanciesPage } from '@pages/candidate/candidate-favourite-vacancies/CandidateFavoriteVacanciesPage';
import { ManagerVacancyDetailsPage } from '@pages/manager/ManagerVacancyDetailsPage';
import { ManagerVacancyCandidatesPage } from '@pages/manager/manager-vacancy-candidates/ManagerVacancyCandidatesPage';
import { ManagerVacanciesPage } from '@pages/manager/ManagerVacanciesPage';
import { CreateVacancyPage } from '@pages/manager/create-vacancy/CreateVacancyPage';
import { ManagerSettingsPage } from '@pages/manager/ManagerSettingsPage';
import { ManagerCandidateResumePage } from '@pages/manager/manager-candidate-resume/ManagerCandidateResumePage';
import { GuestTestPage } from '@pages/guest/GuestTestPage';
import { CandidateLayout } from '@widgets/layouts/CandidateLayout';
import { ManagerLayout } from '@widgets/layouts/ManagerLayout';
import { AuthLayout } from '@widgets/layouts/AuthLayout';

const ProtectedRoute = ({
  allowedRoles,
  children,
}: {
  allowedRoles: ('candidate' | 'hr_manager' | 'admin')[];
  children: React.ReactNode;
}) => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();

  // Пока идет загрузка, не делаем редиректы - показываем ничего или лоадер
  if (isLoading) {
    return null; // или можно вернуть <LoadingSpinner />
  }

  if (!isAuthenticated) {
    // Сохраняем исходный URL для редиректа после авторизации
    const returnUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?returnUrl=${returnUrl}`} replace />;
  }

  if (user && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate page based on user role
    if (user.role === 'candidate') {
      return <Navigate to="/candidate/vacancies" replace />;
    }
    if (user.role === 'hr_manager') {
      return <Navigate to="/manager/vacancies" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <AuthLayout>
        <LoginPage />
      </AuthLayout>
    ),
  },
  {
    path: '/register',
    element: (
      <AuthLayout>
        <RegisterPage />
      </AuthLayout>
    ),
  },
  {
    path: '/',
    element: <Navigate to="/candidate/vacancies" replace />,
  },
  // Guest test flow (no authentication required)
  {
    path: '/guest-test/:vacancyId',
    element: <GuestTestPage />,
  },
  // Candidate routes
  {
    path: '/candidate',
    element: (
      <ProtectedRoute allowedRoles={['candidate']}>
        <CandidateLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: 'vacancies',
        element: <VacanciesListPage />,
      },
      {
        path: 'vacancies/:id',
        element: <VacancyDetailsPage />,
      },
      {
        path: 'test/:vacancyId',
        element: <CandidateTestPage />,
      },
      {
        path: 'tests/:vacancyId',
        element: <CandidateTestPage />,
      },
      {
        path: 'resumes',
        element: <MyResumesPage />,
      },
      {
        path: 'resumes/create',
        element: <CreateResumePage />,
      },
      {
        path: 'resumes/:id/edit',
        element: <ResumeEditPage />,
      },
      {
        path: 'applications',
        element: <MyApplicationsPage />,
      },
      {
        path: 'settings',
        element: <CandidateSettingsPage />,
      },
      {
        path: 'favorites',
        element: <CandidateFavoriteVacanciesPage />,
      },
    ],
  },
  // Manager routes
  {
    path: '/manager',
    element: (
      <ProtectedRoute allowedRoles={['hr_manager']}>
        <ManagerLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: 'vacancies/:id/candidates',
        element: <ManagerVacancyCandidatesPage />,
      },
      {
        path: 'vacancies/:id/edit',
        element: <CreateVacancyPage />,
      },
      {
        path: 'vacancies/:id',
        element: <ManagerVacancyDetailsPage />,
      },
      {
        path: 'vacancies',
        element: <ManagerVacanciesPage />,
      },
      {
        path: 'vacancies/new',
        element: <CreateVacancyPage />,
      },
      {
        path: 'vacancies/create',
        element: <Navigate to="/manager/vacancies/new" replace />,
      },
      {
        path: 'profile',
        element: <ManagerSettingsPage />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export const AppRouter = () => {
  return <RouterProvider router={router} />;
};

