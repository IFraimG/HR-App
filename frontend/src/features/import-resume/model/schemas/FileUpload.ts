
export interface FileUpload {
    id: number
    status: "loading" | "success" | "error"
    file: File
}