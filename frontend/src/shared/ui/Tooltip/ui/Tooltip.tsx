import { RefObject, useEffect, useRef } from "react"
import { useTooltip } from "../hooks/useTooltip";
import "./Tooltip.css"

interface TooltipProps {
    elementRef: RefObject<HTMLElement>
    children: React.ReactNode
}


export const Tooltip = ({ children, elementRef }: TooltipProps) => {
    const tooltipRef = useRef<HTMLDivElement>(null)

    const { 
        position, 
        isVisible,
        onMouseEnter,
        onMouseLeave
    } = useTooltip({ ref: elementRef, tooltipRef })


    useEffect(() => {
        const element = elementRef?.current
        
        if (element) {
            element.addEventListener("mouseenter", onMouseEnter)
            element.addEventListener("mouseleave", onMouseLeave)
        }

        return () => {
            if (element) {
                element.removeEventListener("mouseenter", onMouseEnter)
                element.removeEventListener("mouseleave", onMouseLeave)
            }
        }
    }, [elementRef, onMouseEnter, onMouseLeave])    

    if (!isVisible) return null
    
    return (
        <div
            ref={ tooltipRef } 
            className="tooltip-container"
            style={{
                top: position.top,
                left: position.left
            }}
        >
            { children }
        </div>
    )
}