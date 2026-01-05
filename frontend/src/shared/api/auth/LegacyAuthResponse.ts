import { User } from "@shared/lib";

// Для обратной совместимости
export interface LegacyAuthResponse {
    user: User;
    token: string;
}