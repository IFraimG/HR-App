import { MIME_TYPES } from "./mime_types"

export const checkOnValidExt = (file: File, formats: string[]): boolean => {
    const ext = file.name.split(".").pop()
    const isValidMimeType: boolean = MIME_TYPES.all().includes(file.type)
    
    return isValidMimeType && ext != null && formats.includes(ext.toLocaleLowerCase())
}