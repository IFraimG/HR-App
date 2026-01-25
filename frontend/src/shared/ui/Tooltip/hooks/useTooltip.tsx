import { RefObject, useCallback, useEffect, useState } from "react"
import { Position } from "../types/Position"

interface UseTooltipProps {
    ref: RefObject<HTMLElement>
    tooltipRef: RefObject<HTMLDivElement>
}
export const useTooltip = ({ ref, tooltipRef }: UseTooltipProps) => {
    const [isVisible, setVisible] = useState<boolean>(false)
    const [position, setPosition] = useState<Position>({})

    useEffect(() => {
        if (!ref.current) {
            return
        }

        if (isVisible) {
            const { left, width, top } = ref.current.getBoundingClientRect()

            const tooltipWidth = tooltipRef?.current?.getBoundingClientRect().width || 0

            const middle = left + width / 2 - tooltipWidth / 2

            console.log(tooltipRef, middle, ref.current.getBoundingClientRect())
            const verticalOffset = 12

            setPosition({
                top: top + window.scrollY - verticalOffset,
                left: left + window.scrollX + width / 2 - tooltipWidth / 2,
                width
            })
        }

        if (!isVisible) {
            setPosition({})
        }
    }, [isVisible, ref, tooltipRef])

    const onMouseEnter = useCallback(() => {
        setVisible(true)
    }, [])

    const onMouseLeave = useCallback(() => {
        setVisible(false)
    }, [])

    return {
        position: {
            top: position.top ?? 0,
            left: position.left ?? 0,
            width: position.width ?? 0,
        },
        isVisible,
        onMouseEnter,
        onMouseLeave
    }
}