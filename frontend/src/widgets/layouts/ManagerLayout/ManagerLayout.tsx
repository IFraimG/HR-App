import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { getUserFullName } from '@shared/lib';
import { Button } from '@shared/ui/Button';
// import { useProfileSettings } from '@features/settings';
import { useAuth } from '@features/auth';
import { HelpModalAdvance } from '@widgets/help-modal';

export const ManagerLayout = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  // const { data: profileData } = useProfileSettings();
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  const navigation = [
    { name: 'Мои вакансии', href: '/manager/vacancies' },
  ];

  const handleLogout = () => {
    logout({
      onSuccess: () => {
        navigate('/login', { replace: true });
      },
      onError: () => {
        // Все равно перенаправляем на страницу входа, даже если был ошибка
        navigate('/login', { replace: true });
      },
    });
  };

  const handleHelpModal = (isOpen: boolean) => setIsHelpModalOpen(isOpen)

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link
                  to="/manager/vacancies"
                  className="text-xl font-bold text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md px-1"
                  aria-label="Перейти на страницу вакансий"
                >
                  HR Service
                </Link>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {navigation.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                        isActive
                          ? 'border-blue-500 text-gray-900'
                          : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                      }`}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => handleHelpModal(true)}>
                Помощь
              </Button>
              <Link
                to="/manager/profile"
                className="text-sm text-gray-700 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md px-1 transition-colors cursor-pointer"
                aria-label="Перейти в профиль"
              >
                {getUserFullName(user)}
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Выйти
              </Button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <HelpModalAdvance isHelpModalOpen={isHelpModalOpen} handleHelpModal={handleHelpModal} />
    </div>
  );
};

