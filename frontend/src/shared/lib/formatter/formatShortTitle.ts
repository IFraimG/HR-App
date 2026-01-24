
export const formatShortTitle = (str: string, maxLength = 30) => {
    if (!str || str.length <= maxLength) return str

    const ellipsis = "..."
    const charsToShow = maxLength - ellipsis.length
    const startLength = Math.ceil(charsToShow / 2)
    const endLength = Math.floor(charsToShow / 2)

    return str.slice(0, startLength) + ellipsis + str.slice(str.length - endLength)
}