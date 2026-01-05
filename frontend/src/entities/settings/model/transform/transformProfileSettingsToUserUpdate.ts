import { BackendUserUpdate, mapCountryToBackend, UpdateProfileSettingsPayload } from "@entities/settings";

// Преобразование данных профиля из формата фронтенда в формат бэкенда
export const transformProfileSettingsToUserUpdate = (payload: UpdateProfileSettingsPayload): BackendUserUpdate => {
    // Разделяем fullName на first_name и last_name
    const nameParts = payload.fullName.trim().split(' ');
    const first_name = nameParts[0] || '';
    const last_name = nameParts.slice(1).join(' ') || '';
  
    const update: BackendUserUpdate = {
      first_name: first_name || undefined,
      last_name: last_name || undefined,
      phone: payload.phone || undefined,
      avatar_url: payload.avatarUrl || undefined,
      country: mapCountryToBackend(payload.country),
      city: payload.city || undefined,
      github: payload.github || undefined,
      whatsapp: payload.whatsapp || undefined,
    };
  
    // Сохраняем telegram в settings
    // Примечание: settings полностью заменяется, поэтому если есть другие поля в settings,
    // они будут потеряны. Но для текущей задачи это приемлемо, так как мы используем settings только для telegram.
    if (payload.telegram !== undefined) {
      update.settings = {
        telegram: payload.telegram || null,
      };
    }
  
    return update;
}