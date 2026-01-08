import { UserDataInRegister } from "@features/auth/model/schemas/UserDataInRegister";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { registerRequest } from "../requests/registerRequest";


export const useRegistration = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (userData: UserDataInRegister) => {
          try {
            const loginData = await registerRequest(userData)
            
            return loginData
          } catch (error: any) {
            // Improve error messages from backend
            if (error.response?.data?.detail) {
              const detail = error.response.data.detail;
              if (detail.includes('Email already registered') || detail.includes('already registered')) {
                throw new Error('Этот email уже зарегистрирован');
              }
              if (detail.includes('User agreement must be accepted')) {
                throw new Error('Необходимо принять пользовательское соглашение');
              }
              throw new Error(detail);
            }
            if (error.message) {
              throw error;
            }
            throw new Error('Ошибка при регистрации. Попробуйте еще раз.');
          }
        },
        onSuccess: (data) => {
          queryClient.setQueryData(['user'], data.user);
        },
    })
}