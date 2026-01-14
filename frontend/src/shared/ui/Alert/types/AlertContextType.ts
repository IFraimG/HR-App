
export interface AlertContextType {
    showAlert: (type: string, title: string, description: string, duration?: number) => void
}