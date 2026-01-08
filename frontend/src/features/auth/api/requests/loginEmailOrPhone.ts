import { LoginEmailOrPhoneResponse } from "@features/auth/model/schemas/LoginEmailOrPhoneResponse";
import { AuthResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


export const loginEmailOrPhone = async (credentials: { emailOrPhone: string; password: string }): Promise<LoginEmailOrPhoneResponse> => {
    // Real API call - backend expects email_or_phone

    const { data } = await apiClient.post<AuthResponse>('/auth/login', {
        email_or_phone: credentials.emailOrPhone,
        password: credentials.password,
    })
      
      // Transform backend response to frontend format
    return {
        user: data.user,
        token: data.access_token,
    };
}