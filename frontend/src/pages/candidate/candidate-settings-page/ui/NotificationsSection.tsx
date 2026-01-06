import { useUpdateNotificationSettings } from "@features/settings";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Checkbox } from "@shared/ui/Checkbox"
import { useState } from "react";

interface NotificationsSectionProps {
    notificationData: any
}

export const NotificationsSection = ({ notificationData,  }: NotificationsSectionProps) => {
    const [notificationError, setNotificationError] = useState('');
    const updateNotificationMutation = useUpdateNotificationSettings();


    const handleToggleEmailNotifications = async (checked: boolean) => {
        setNotificationError('');
    
        try {
          await updateNotificationMutation.mutateAsync({
            emailNotificationsEnabled: checked,
          });
        } catch (error) {
          setNotificationError('Ошибка при сохранении настроек уведомлений');
        }
    }

    return (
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
    )
}