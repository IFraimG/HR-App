import { LoginEmailOrPhoneResponse } from "@features/auth/model/schemas/LoginEmailOrPhoneResponse";
import { UserDataInRegister } from "@features/auth/model/schemas/UserDataInRegister";
import { AuthResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";
import { User } from "@shared/lib";

export const registerRequest = async (userData: UserDataInRegister): Promise<LoginEmailOrPhoneResponse> => {
        // Register endpoint returns only UserResponse (no token)
        await apiClient.post<User>('/auth/register', userData);
        
        // After registration, automatically login to get token
        // Use email for login (phone might not be set)
        const loginCredentials = userData.email 
          ? { email_or_phone: userData.email, password: userData.password }
          : userData.phone
          ? { email_or_phone: userData.phone, password: userData.password }
          : null;
        
        if (!loginCredentials) {
          throw new Error('Email обязателен для регистрации');
        }
        
        // Wait a bit for DB to be ready (sometimes there's a small delay)
        await new Promise((resolve) => setTimeout(resolve, 500));
        
        // Try login with retry
        let loginData;
        let retries = 3;
        while (retries > 0) {
          try {
            const response = await apiClient.post<AuthResponse>('/auth/login', loginCredentials);
            loginData = response.data;
            break;
          } catch (loginError: any) {
            retries--;
            if (retries === 0) {
              // If login fails, throw a more descriptive error
              const errorMessage = loginError.response?.data?.detail || loginError.message || 'Не удалось войти после регистрации';
              throw new Error(`Регистрация прошла успешно, но не удалось войти: ${errorMessage}. Попробуйте войти вручную.`);
            }
            // Wait before retry
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }
        }
        
        if (!loginData) {
          throw new Error('Не удалось получить токен после регистрации');
        }

        // Return in frontend format
        return {
          user: loginData.user,
          token: loginData.access_token,
        };
}