import { mapCountryFromBackend, ProfileSettings } from "@entities/settings";
import { BackendUserResponse } from "@shared/api"

// Преобразование пользователя из формата бэкенда в формат фронтенда
export const transformUserToProfileSettings = (backendUser: BackendUserResponse): ProfileSettings => {
    // Получаем telegram из settings, если он там есть
    const telegram = backendUser.settings?.telegram || '';
    
    return {
      fullName: `${backendUser.first_name} ${backendUser.last_name}`.trim(),
      country: mapCountryFromBackend(backendUser.country),
      city: backendUser.city || undefined,
      email: backendUser.email,
      phone: backendUser.phone || undefined,
      telegram: telegram || undefined,
      github: backendUser.github || undefined,
      whatsapp: backendUser.whatsapp || undefined,
      avatarUrl: backendUser.avatar_url || undefined,
    };
}