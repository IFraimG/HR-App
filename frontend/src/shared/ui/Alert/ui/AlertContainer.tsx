import { AlertData } from "@shared/ui/Alert"
import { AlertItem } from "./AlertItem"


interface AlertContainerProps {
    alerts: AlertData[]
    onClose: (id: string) => void
}

export const AlertContainer = ({ alerts, onClose }: AlertContainerProps) => {
    if (alerts.length == 0) return null

    return (
        <>
        { 
          alerts.map((alert) => {
            return (
              <div key={alert.id} className="absolute right-10 bottom-5 z-20">
                <AlertItem alert={alert} onClose={onClose} />
              </div>
            )
          })
        }
        </>
    )
}