import { useCandidateSettingsStore } from "@entities/candidate"
import { useUpdateProfileSettings } from "@features/settings"
import { getCityOptions, getCountryOptions } from "@shared/lib"
import { Button } from "@shared/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Input } from "@shared/ui/Input"
import { Select } from "@shared/ui/Select"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

interface CandidateSettingsInfoSectionProps {
    profileData: any
}

export const CandidateSettingsInfoSection = ({ profileData }: CandidateSettingsInfoSectionProps) => {
    const navigate = useNavigate();
    const updateProfileMutation = useUpdateProfileSettings();

    const profileForm = useCandidateSettingsStore((state) => state.profileForm)
    const initializeProfileForm = useCandidateSettingsStore((state) => state.initializeProfileForm)
    const handleProfileFieldChangeStore = useCandidateSettingsStore((state) => state.handleProfileFieldChange)
    const updateWhatsappProfileField = useCandidateSettingsStore((state) => state.updateWhatsappProfileField)
    const updateGithubProfileField = useCandidateSettingsStore((state) => state.updateGithubProfileField)
   
    const errors = useCandidateSettingsStore((state) => state.errors)
    const validateProfileForm = useCandidateSettingsStore((state) => state.validateProfileForm)
    const updateErrorsInHandleSaveProfile = useCandidateSettingsStore((state) => state.updateErrorsInHandleSaveProfile)
    const updateErrorsInHandleProfileFieldChange = useCandidateSettingsStore((state) => state.updateErrorsInHandleProfileFieldChange)

    // Initialize form with profile data
    useEffect(() => {
        if (profileData) {
            initializeProfileForm(profileData)

            // Show optional fields if they have values
            setShowGithub(!!profileData.github);
            setShowWhatsapp(!!profileData.whatsapp);
        }
    }, [profileData]);


    const countryOptions = getCountryOptions();
    const cityOptions = getCityOptions(profileForm.country);

    // UI state for optional fields
    const [showGithub, setShowGithub] = useState(false);
    const [showWhatsapp, setShowWhatsapp] = useState(false);

    const [successMessage, setSuccessMessage] = useState('');

    const handleNavigateToResumes = () => {
        navigate('/candidate/resumes');
    }

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSuccessMessage('');
    
        if (!validateProfileForm(profileForm)) {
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
            updateErrorsInHandleSaveProfile()
        }
    }

    const handleProfileFieldChange = (field: string, value: string) => {
        handleProfileFieldChangeStore(profileForm, field, value)
    
        // Clear error for this field
        if (errors[field]) {
            updateErrorsInHandleProfileFieldChange(errors, field)
        }
        setSuccessMessage('');
    }


  const handleAddGithub = () => {
    setShowGithub(true);
  }

  const handleAddWhatsapp = () => {
    setShowWhatsapp(true);
  }

  const handleRemoveGithub = () => {
    setShowGithub(false);

    updateGithubProfileField(profileForm)
  }

  const handleRemoveWhatsapp = () => {
    setShowWhatsapp(false)
    
    updateWhatsappProfileField(profileForm)
  }

    return (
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
    )
}