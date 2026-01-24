
export interface BackendImportResumeZipResponse {
    total_files: number
    processed_files: number
    failed_files: number
    files: FileInZipResume[]
    uploaded_at: string
    zip_filename: string
    zip_size: number
}

interface FileInZipResume {
    filename: string
    status: string
    error: string | null
    size: number
    file_id: number
    url: string
}