import { checkOnValidExt } from "@shared/lib/files"
import { useToast } from "@shared/ui/Toast"
import { ChangeEvent, useState } from "react"

interface DropzoneProps {
    upload: (files: File[]) => void
    isAlertInvalidFiles?: boolean
    formats?: string[]
    maxSize?: number
}
export const Dropzone = ({ upload, formats, maxSize, isAlertInvalidFiles = true, }: DropzoneProps) => {
    const [isDragOver, setIsDragOver] = useState(false)
    const toast = useToast()

    const handleFormats = (): string => {
        return formats != null ? formats.map(item => "." + item).join(", ") : "*"
    }
    
    const handleFiles = (files: FileList) => {
        const filesArray = Array.from(files)
        if (formats == null) {
            upload(filesArray)
        } else {
            const validFiles: File[] = []
            const invalidFilesNames: string[] = []
            const invalidFilesSizes: string[] = []

            filesArray.forEach((file: File) => {
                const isValid = checkOnValidExt(file, formats)
                if (!isValid) {
                    invalidFilesNames.push(file.name)
                }
                else if (maxSize != null && file.size > maxSize) {
                    invalidFilesSizes.push(file.name)
                } else {
                    validFiles.push(file)
                }
            })
            console.log(validFiles)
            upload(validFiles)
            if (isAlertInvalidFiles) {
                if (invalidFilesNames.length > 0) {
                    toast.showToast(`Вы некорректно указали следующие файлы: ${invalidFilesNames.join(", ")}`, "error")
                }
                else if (invalidFilesSizes.length > 0) {
                    toast.showToast(`Эти файлы превышают максимальный размер: ${invalidFilesNames.join(", ")}`, "error")
                }
            }
        }
    }

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault()
        event.stopPropagation()

        setIsDragOver(false)

        if (event.dataTransfer?.files?.length) {
            handleFiles(event.dataTransfer.files)
        }
    }

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault()
        event.stopPropagation()
        setIsDragOver(true)
    }

    const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault()
        event.stopPropagation()
        setIsDragOver(false)
    }

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (event.target.files?.length) {
            handleFiles(event.target.files)
            event.target.value = ""
        }
    }

    return (
        <div 
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`bg-gray-100 px-4 pt-2 pb-4 border rounded-lg transition
                ${isDragOver ? "border-indigo-500 bg-indigo-50" : "border-black/25"}
            `}
        >
            <label htmlFor="file-upload">
            <div 
                className={`
                    mt-2 flex justify-center rounded-lg border border-dashed px-6 py-10 cursor-pointer
                    ${isDragOver ? "border-blue-400" : "border-black/25"}`}
            >
                <div className="text-center">
                    <svg className="m-auto" xmlns="http://www.w3.org/2000/svg" height="48px" viewBox="0 -960 960 960" width="48px" fill="rgba(0, 0, 0, 0.8)"><path d="M450-313v-371L330-564l-43-43 193-193 193 193-43 43-120-120v371h-60ZM220-160q-24 0-42-18t-18-42v-143h60v143h520v-143h60v143q0 24-18 42t-42 18H220Z"/></svg>                    <div className="mt-4 text-sm/6 text-gray-400">
                        <label htmlFor="file-upload" className="relative cursor-pointer rounded-md bg-transparent font-semibold text-black focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-indigo-500 hover:text-indigo-300">
                            <span className="text-lg">Перетащите файлы сюда</span>
                            <input 
                                id="file-upload" 
                                type="file" 
                                multiple 
                                name="file-upload" 
                                accept={handleFormats()}
                                className="sr-only" 
                                onChange={handleInputChange}
                            />
                        </label>
                        <p className="pl-1 text-gray-500 text-md">или выберите на устройстве</p>
                    </div>
                    { formats != null ?
                        <p className="text-xs/5 text-gray-400">
                            Поддерживаются: { handleFormats() }
                        </p>
                    : '' }  
                </div>
            </div>
            </label>
        </div>
    )
}