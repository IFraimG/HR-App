import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logoutRequest } from "@features/auth"

export const useLogout = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
          try {
            await logoutRequest()
          } catch (error) {
            console.log(error)
            // Даже если запрос не удался, продолжаем logout на клиенте
          }
        },
        onSuccess: () => {
          queryClient.clear();
        },
    })
}