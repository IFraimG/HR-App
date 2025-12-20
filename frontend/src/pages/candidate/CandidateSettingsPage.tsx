import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@shared/ui/Card';
import { Input } from '@shared/ui/Input';
import { Select } from '@shared/ui/Select';
import { Button } from '@shared/ui/Button';
import { Checkbox } from '@shared/ui/Checkbox';
import {
  useProfileSettings,
  useUpdateProfileSettings,
  useNotificationSettings,
  useUpdateNotificationSettings,
} from '@features/settings';
import {
  getCountryOptions,
  getCityOptions,
} from '@features/settings/config/locationData';

export const CandidateSettingsPage = () => {
  const navigate = useNavigate();

  // Profile settings
  const { data: profileData, isLoading: isLoadingProfile } = useProfileSettings();
  const updateProfileMutation = useUpdateProfileSettings();

  // Notification settings
  const { data: notificationData, isLoading: isLoadingNotifications } = useNotificationSettings();
  const updateNotificationMutation = useUpdateNotificationSettings();

  // Form state
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    country: '',
    city: '',
    email: '',
    phone: '',
    telegram: '',
    github: '',
    whatsapp: '',
  });

  // UI state for optional fields
  const [showGithub, setShowGithub] = useState(false);
  const [showWhatsapp, setShowWhatsapp] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [notificationError, setNotificationError] = useState('');

  // Initialize form with profile data
  useEffect(() => {
    if (profileData) {
      setProfileForm({
        fullName: profileData.fullName || '',
        country: profileData.country || '',
        city: profileData.city || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        telegram: profileData.telegram || '',
        github: profileData.github || '',
        whatsapp: profileData.whatsapp || '',
      });

      // Show optional fields if they have values
      setShowGithub(!!profileData.github);
      setShowWhatsapp(!!profileData.whatsapp);
    }
  }, [profileData]);

  const handleProfileFieldChange = (field: string, value: string) => {
    setProfileForm((prev) => {
      const updated = { ...prev, [field]: value };

      // When country changes, reset city
      if (field === 'country') {
        updated.city = '';
      }

      return updated;
    });

    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
    setSuccessMessage('');
  };

  const handleAddGithub = () => {
    setShowGithub(true);
  };

  const handleAddWhatsapp = () => {
    setShowWhatsapp(true);
  };

  const handleRemoveGithub = () => {
    setShowGithub(false);
    setProfileForm((prev) => ({ ...prev, github: '' }));
  };

  const handleRemoveWhatsapp = () => {
    setShowWhatsapp(false);
    setProfileForm((prev) => ({ ...prev, whatsapp: '' }));
  };

  const validateProfileForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!profileForm.fullName.trim()) {
      newErrors.fullName = 'ФИО обязательно для заполнения';
    }

    if (!profileForm.email.trim()) {
      newErrors.email = 'Email обязателен для заполнения';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) {
      newErrors.email = 'Введите корректный email';
    }

    if (!profileForm.phone.trim()) {
      newErrors.phone = 'Телефон обязателен для заполнения';
    }

    if (!profileForm.telegram.trim()) {
      newErrors.telegram = 'Telegram обязателен для заполнения';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');

    if (!validateProfileForm()) {
      return;
    }

    try {
      await updateProfileMutation.mutateAsync({
        fullName: profileForm.fullName.trim(),
        country: profileForm.country || undefined,
        city: profileForm.city || undefined,
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim(),
        telegram: profileForm.telegram.trim(),
        github: profileForm.github.trim() || undefined,
        whatsapp: profileForm.whatsapp.trim() || undefined,
      });

      setSuccessMessage('Изменения успешно сохранены');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrors({ submit: 'Ошибка при сохранении. Попробуйте еще раз.' });
    }
  };

  const handleToggleEmailNotifications = async (checked: boolean) => {
    setNotificationError('');

    try {
      await updateNotificationMutation.mutateAsync({
        emailNotificationsEnabled: checked,
      });
    } catch (error) {
      setNotificationError('Ошибка при сохранении настроек уведомлений');
    }
  };

  const handleNavigateToResumes = () => {
    navigate('/candidate/resumes');
  };

  const countryOptions = getCountryOptions();
  const cityOptions = getCityOptions(profileForm.country);

  if (isLoadingProfile || isLoadingNotifications) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Настройки</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
            <div className="h-32 bg-gray-200 animate-pulse rounded-lg" />
          </div>
          <div className="lg:col-span-1" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Настройки</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Form (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile & Basic Info Section */}
          <Card>
            <CardHeader>
              <CardTitle>Профиль и основная информация</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-6">
                {/* Full Name Field */}
                <Input
                  label="ФИО"
                  value={profileForm.fullName}
                  onChange={(e) => handleProfileFieldChange('fullName', e.target.value)}
                  required
                  error={errors.fullName}
                />

                {/* Country and City */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Страна"
                    value={profileForm.country}
                    onChange={(e) => handleProfileFieldChange('country', e.target.value)}
                    options={countryOptions}
                    error={errors.country}
                  />
                  <Select
                    label="Город"
                    value={profileForm.city}
                    onChange={(e) => handleProfileFieldChange('city', e.target.value)}
                    options={cityOptions}
                    disabled={!profileForm.country}
                    error={errors.city}
                  />
                </div>

                {/* Contact Fields */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Контакты</h3>
                  
                  {/* Required Fields */}
                  <div className="space-y-4">
                    <Input
                      label="Email"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => handleProfileFieldChange('email', e.target.value)}
                      required
                      error={errors.email}
                    />
                    <Input
                      label="Телефон"
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => handleProfileFieldChange('phone', e.target.value)}
                      placeholder="+7 (999) 123-45-67"
                      required
                      error={errors.phone}
                    />
                    <Input
                      label="Telegram"
                      value={profileForm.telegram}
                      onChange={(e) => handleProfileFieldChange('telegram', e.target.value)}
                      placeholder="@username"
                      required
                      error={errors.telegram}
                    />
                  </div>

                  {/* Optional Fields */}
                  <div className="space-y-4 pt-2">
                    {!showGithub ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddGithub}
                      >
                        Добавить GitHub
                      </Button>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="block text-sm font-medium text-gray-700">
                            GitHub
                          </label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemoveGithub}
                            className="text-red-600 hover:text-red-700"
                          >
                            Удалить
                          </Button>
                        </div>
                        <Input
                          type="url"
                          value={profileForm.github}
                          onChange={(e) => handleProfileFieldChange('github', e.target.value)}
                          placeholder="https://github.com/username"
                          error={errors.github}
                        />
                      </div>
                    )}

                    {!showWhatsapp ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddWhatsapp}
                      >
                        Добавить WhatsApp
                      </Button>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="block text-sm font-medium text-gray-700">
                            WhatsApp
                          </label>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemoveWhatsapp}
                            className="text-red-600 hover:text-red-700"
                          >
                            Удалить
                          </Button>
                        </div>
                        <Input
                          type="tel"
                          value={profileForm.whatsapp}
                          onChange={(e) => handleProfileFieldChange('whatsapp', e.target.value)}
                          placeholder="+79991234567"
                          error={errors.whatsapp}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Success/Error Messages */}
                {successMessage && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                    <p className="text-sm text-green-800">{successMessage}</p>
                  </div>
                )}

                {errors.submit && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-800">{errors.submit}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={updateProfileMutation.isPending}
                    disabled={updateProfileMutation.isPending}
                  >
                    Сохранить изменения
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleNavigateToResumes}
                  >
                    Перейти к резюме
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Notifications Section */}
          <Card>
            <CardHeader>
              <CardTitle>Уведомления</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Checkbox
                  label="Получать уведомления на email"
                  checked={notificationData?.emailNotificationsEnabled || false}
                  onChange={(e) => handleToggleEmailNotifications(e.target.checked)}
                  disabled={updateNotificationMutation.isPending}
                />
                <p className="text-sm text-gray-600">
                  Мы будем отправлять уведомления о новых откликах и приглашениях на собеседование
                </p>

                {notificationError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-800">{notificationError}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Empty for now (1/3 width) */}
        <div className="lg:col-span-1" />
      </div>
    </div>
  );
};
