
export interface FileUpload {
    id: string
    status: "loading" | "success" | "error"
    file: File
    error?: string
}