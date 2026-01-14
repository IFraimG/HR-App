import { ReactNode, useCallback, useState } from "react"
import { AlertContainer, AlertContext, AlertData } from "@shared/ui/Alert"

interface AlertProviderProps {
    children: ReactNode
}

export const AlertProvider = ({ children }: AlertProviderProps) => {
    const [alerts, updateAlerts] = useState<AlertData[]>([])

    const handleCloseAlert = useCallback((id: string) => {
        updateAlerts((prev) => prev.filter((alert) => alert.id !== id));
    }, []);

    const showAlert = useCallback((type: string, title: string, description: string, duration: number = 3000) => {

      const id = `toast-${Date.now()}-${Math.random()}`;
      const newToast: AlertData = {
        id,
        type,
        title,
        description,
        duration
      };
      updateAlerts((prev) => [...prev, newToast]);
    }, [handleCloseAlert])

    return (
        <AlertContext.Provider value={{ showAlert }}>
            { children }
            <AlertContainer alerts={ alerts } onClose={handleCloseAlert} />
        </AlertContext.Provider>
    )
}