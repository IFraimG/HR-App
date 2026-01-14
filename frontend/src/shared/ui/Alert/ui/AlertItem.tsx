import { useEffect } from "react";
import { SuccessAlert } from "@shared/ui/SuccessAlert";
import { AlertData } from "@shared/ui/Alert";

interface AlertItemProps {
    alert: AlertData
    onClose: (id: string) => void
}
export const AlertItem = ({ alert, onClose }: AlertItemProps) => {

    console.log(alert)
    useEffect(() => {
        const timer = setTimeout(() => {
          onClose(alert.id)
        }, alert.duration)
    
        return () => clearTimeout(timer)

      }, [alert.id, alert.duration, onClose])
    

    switch (alert.type) {
        case 'success':
            return <SuccessAlert title={alert.title} description={alert.description} />
        // case 'warning':
        //     return <SuccessAlert title={alert.title} description={alert.description} />
        default:
            return <SuccessAlert title={alert.title} description={alert.description} />
    }
}