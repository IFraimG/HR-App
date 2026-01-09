import { Card, CardHeader, CardTitle, CardContent } from '@shared/ui/Card';
import { LoginComponent } from '@features/auth';

export const LoginPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-color-3 via-color-2 to-color-1 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-color-1">Вход в систему</CardTitle>
          </CardHeader>
          <CardContent>
            <LoginComponent />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
