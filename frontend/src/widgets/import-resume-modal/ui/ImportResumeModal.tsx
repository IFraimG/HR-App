import { Dropzone } from "@shared/ui/Dropzone"
import { Modal } from "@shared/ui/Modal"
import { FilesLoaderQueue } from "./FilesLoaderQueue"
import { useState } from "react"


interface ImportResumeModalProps {
    isOpen: boolean,
    onClose: () => void
}
export const ImportResumeModal = ({ isOpen, onClose }: ImportResumeModalProps) => {
    const [files, setFiles] = useState<File[] | null>(null)

    const fileOnUpload = (newFiles: File[]) => {
        if (newFiles.length > 0) {
            if (files == null) setFiles(newFiles)
            else setFiles([...files, ...newFiles])
        }
    }

    const onStopFileLoading = () => {
        setFiles(null)
        onClose()
    }

    return (
        <Modal 
            title="Загрузка резюме"
            isOpen={ isOpen }
            onClose={ onClose }
        >
            <div className="px-6 py-4">
                <Dropzone formats={["pdf", "zip"]} upload={fileOnUpload} />
                { files != null ?
                    <FilesLoaderQueue onStopFileLoading={onStopFileLoading} files={files} />
                : ''}
            </div>
        </Modal>
    )
}