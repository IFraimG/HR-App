import { User } from "@shared/lib";

export interface AuthResponse {
    access_token: string;
    token_type: string;
    user: User
}  