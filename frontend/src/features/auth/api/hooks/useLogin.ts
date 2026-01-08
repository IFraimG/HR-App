import { useMutation, useQueryClient } from "@tanstack/react-query";
import { loginEmailOrPhone } from "../requests/loginEmailOrPhone";


export const useLogin = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (credentials: { emailOrPhone: string; password: string }) => {
          try {
            const { user, token } = await loginEmailOrPhone(credentials) 
            return { user, token }
          } catch (error: any) {
            // Improve error messages from backend
            if (error.response?.data?.detail) {
              const detail = error.response.data.detail;
              if (detail.includes('Incorrect email/phone or password')) {
                throw new Error('Неверный email/телефон или пароль');
              }
              throw new Error(detail);
            }
            if (error.message) {
              throw error;
            }
            throw new Error('Ошибка при входе. Попробуйте еще раз.');
          }
        },
        onSuccess: (data) => {
          queryClient.setQueryData(['user'], data.user);
        },
    })
}