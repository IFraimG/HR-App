import { User } from "@shared/lib";

// Helper function to get full name
export const getUserFullName = (user: User | null | undefined): string => {
    if (!user) return 'Пользователь';
    return `${user.first_name} ${user.last_name}`.trim() || user.email || 'Пользователь';
}