import { Dropzone } from "@shared/ui/Dropzone"
import { Modal } from "@shared/ui/Modal"
import { FilesLoaderQueue } from "./FilesLoaderQueue"
import { useEffect, useState } from "react"
import { sendResumePdfFile, sendResumeZipFile } from "@features/import-resume/api"
import { checkOnValidExt } from "@shared/lib/files"
import { FileUpload, FileUploadStatusType } from "@features/import-resume"
import { useSearchParams } from "react-router-dom"


interface ImportResumeModalProps {
    isOpen: boolean,
    onClose: () => void
}
export const ImportResumeModal = ({ isOpen, onClose }: ImportResumeModalProps) => {
    const [searchParams, _] = useSearchParams()
    const vacancyId: string | null = searchParams.get("file_vacancy_id")

    const [files, setFiles] = useState<FileUpload[]>([])

    const fileOnUpload = async (newFiles: File[]) => {
        if (newFiles.length > 0) {
            const newListFiles: FileUpload[] = newFiles.map((item, index) => {
                return { id: newFiles.length + index, file: item, status: "loading" }
            })

            const newFullFilesList = [...files, ...newListFiles]
            setFiles((prev) => [...prev, ...newListFiles])

            const filesResult = Promise.all(
                newFiles.map(async (item: File, index: number) => {
                    if (checkOnValidExt(item, ["pdf"])) {
                        const fileRes = await sendResumePdfFile(vacancyId, item)
                        return { ...fileRes, index: newFiles.length + index }
                    }
                    else if (checkOnValidExt(item, ["zip"])) {
                        const fileRes = await sendResumeZipFile(vacancyId, item)
                        return { ...fileRes, index: newFiles.length + index }
                    }
                })
            )
            const resResult = await filesResult
            if (files != null) {
                const resultListFiles = newFullFilesList.map((item, index) => {
                    const resultItemIndex = resResult.findIndex(fileRes => fileRes?.index == item.id)
                    console.log(resultItemIndex, index)
                    if (resultItemIndex != -1) {
                        return { ...item, status: FileUploadStatusType.success }
                    } else {
                        return { ...item, status: FileUploadStatusType.error }
                    }
                })
                setFiles(() => [...resultListFiles])
            }
        }
    }

    useEffect(() => {

    }, [files])

    const onStopFileLoading = () => {
        setFiles([])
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
                { files != null && files.length > 0 ?
                    <FilesLoaderQueue onStopFileLoading={onStopFileLoading} files={files} />
                : ''}
            </div>
        </Modal>
    )
}