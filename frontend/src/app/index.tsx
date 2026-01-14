import { AlertProvider } from '@shared/ui/Alert';
import { QueryProvider } from './providers';
import { AppRouter } from './router';
import { ToastProvider } from '@shared/ui/Toast';

export const App = () => {
  return (
    <QueryProvider>
      <ToastProvider>
        <AlertProvider>
          <AppRouter />
        </AlertProvider>
      </ToastProvider>
    </QueryProvider>
  );
};

