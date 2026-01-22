import { cn } from "@shared/lib"
import "./ProgressBar.css"

interface ProgressBarProps {
    className?: string
}
export const ProgressBar = ({ className }: ProgressBarProps) => {

    return (
        <div className={cn(className, "progress-wrapper")}>
            <div className="progress-bar"></div>
        </div>
    )
}

ProgressBar.displayName = 'ProgressBar';
