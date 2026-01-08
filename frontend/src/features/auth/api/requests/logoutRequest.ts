import { apiClient } from "@shared/config/api";

export const logoutRequest = async () => {
    await apiClient.post('/auth/logout');
}