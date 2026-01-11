import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUserFullName } from '@shared/lib';
import { IconButton } from '@shared/ui/IconButton';
import { Button } from '@shared/ui/Button';
import { useAuth } from '@features/auth';
import { HelpModal } from '@widgets/help-modal';

export const CandidateHeader = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    setIsMenuOpen(false);
    logout({
      onSuccess: () => {
        navigate('/login', { replace: true });
      },
      onError: (error) => {
        console.log(error)
        // Все равно перенаправляем на страницу входа, даже если был ошибка
        navigate('/login', { replace: true });
      },
    });
  };

  const handleHelpModal = (isOpen: boolean) => {
    setIsHelpModalOpen(isOpen);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Logo and Navigation */}
          <div className="flex items-center space-x-8">
            <Link to="/candidate/vacancies" className="flex-shrink-0">
              <h1 className="text-xl font-bold text-color-1">HR Service</h1>
            </Link>
            <div className="hidden md:flex space-x-6">
              {/* <Link
                to="/candidate/vacancies"
                className="text-sm font-medium text-gray-700 hover:text-color-1 transition-colors"
              >
                Вакансии
              </Link> */}
              <Link
                to="/candidate/resumes"
                className="text-sm font-medium text-gray-700 hover:text-color-1 transition-colors"
              >
                Мои резюме
              </Link>
              <Link
                to="/candidate/applications"
                className="text-sm font-medium text-gray-700 hover:text-color-1 transition-colors"
              >
                Отклики
              </Link>
            </div>
            {/* Liked/Favorites */}
            {/* <Link
              to="/candidate/favorites"
              className="hidden sm:flex"
              aria-label="Понравившиеся вакансии"
            >
              <IconButton
                variant="ghost"
                size="md"
                aria-label="Понравившиеся вакансии"
              >
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </IconButton>
            </Link> */}
          </div>

          {/* Right side - Controls */}
          <div className="flex items-center space-x-4">
            {/* Help */}
            <Button variant="ghost" size="sm" className="hidden sm:flex" onClick={() => handleHelpModal(true)}>
              Помощь
            </Button>

            {/* Burger Menu */}
            <div className="relative" ref={menuRef}>
              <IconButton
                variant="ghost"
                size="md"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Меню"
                aria-expanded={isMenuOpen}
              >
                <svg
                  className="w-6 h-6 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </IconButton>

              {/* Dropdown Menu */}
              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1">
                    {/* User Info (non-clickable) */}
                    <div className="px-4 py-3 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-900">{getUserFullName(user)}</p>
                    </div>

                    {/* Settings */}
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        navigate('/candidate/settings');
                      }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      Настройки
                    </button>

                    {/* Switch to Manager */}
                    {/* <button
                      onClick={handleSwitchToManager}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      К поиску сотрудников
                    </button> */}

                    {/* Logout */}
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      Выйти из аккаунта
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <HelpModal isHelpModalOpen={isHelpModalOpen} handleHelpModal={handleHelpModal}  />
    </nav>
  );
};

