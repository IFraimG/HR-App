import { createContext, useContext } from "react"

interface AlertContextType {
    showSuccessAlert: (title: string, description?: string) => void
}

const AlertContext = createContext<AlertContextType | undefined>(undefined)
export const useAlert = () => {
    const context = useContext(AlertContext)
    if (!context) {
        throw new Error('useAlert must be used within ToastProvider');
    }
     
    return context
}