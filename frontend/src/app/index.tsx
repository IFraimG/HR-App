import { QueryProvider } from './providers';
import { AppRouter } from './router';
import { ToastProvider } from '@shared/ui/Toast';

export const App = () => {
  return (
    <QueryProvider>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </QueryProvider>
  );
};

