import { createContext, useContext } from "react"
import { AlertContextType } from '@shared/ui/Alert';



export const AlertContext = createContext<AlertContextType | undefined>(undefined)


export const useAlert = () => {
    const context = useContext(AlertContext)
    if (!context) {
        throw new Error('useAlert must be used within AlertProvider');
    }
     
    return context
}
