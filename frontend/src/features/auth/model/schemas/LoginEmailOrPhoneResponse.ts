import { User } from "@shared/lib"

export interface LoginEmailOrPhoneResponse {
    user: User
    token: string
}