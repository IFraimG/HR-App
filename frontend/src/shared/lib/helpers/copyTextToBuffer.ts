
export const copyTextToBuffer = async (text: string): Promise<boolean> => {
    try {
        await navigator.clipboard.writeText(text)
        return true
    } catch (err) {
        console.log(err)
        return false
    }
}