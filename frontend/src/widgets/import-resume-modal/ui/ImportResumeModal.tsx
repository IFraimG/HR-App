import { Dropzone } from "@shared/ui/Dropzone"
import { Modal } from "@shared/ui/Modal"
import { FilesLoaderQueue } from "./FilesLoaderQueue"
import { useState } from "react"
import { sendResumePdfFile, sendResumeZipFile } from "@features/import-resume/api"
import { checkOnValidExt } from "@shared/lib/files"
import { FileUpload, FileUploadStatusType } from "@features/import-resume"
import { useSearchParams } from "react-router-dom"
import { generateLocalId } from "@shared/lib"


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
            const newListFiles: FileUpload[] = newFiles.map((item) => {
                return { id: generateLocalId(), file: item, status: "loading" }
            })

            const newFullFilesList = [...files, ...newListFiles]
            setFiles((prev) => [...prev, ...newListFiles])

            const filesResult = Promise.all(
                newListFiles.map(async (item: FileUpload) => {
                    try {
                        if (checkOnValidExt(item.file, ["pdf"])) {
                            const fileRes = await sendResumePdfFile(vacancyId, item.file)
                            return { ...item, fileRes }
                        }
                        else if (checkOnValidExt(item.file, ["zip"])) {
                            const fileRes = await sendResumeZipFile(vacancyId, item.file)
                            return { ...item, fileRes }
                        }
                    } catch (err: any) {
                        console.log("err", err)

                        const resultItemIndex = newFullFilesList.findIndex((fileRes: any) => fileRes.id == item.id)
                        if (resultItemIndex != -1 && newFullFilesList[resultItemIndex] != null) {
                            newFullFilesList[resultItemIndex].status = FileUploadStatusType.error
                            newFullFilesList[resultItemIndex].error = err.message
                        }
                        return { ...newFullFilesList[resultItemIndex] }
                    }
                })
            )
            try {
                const resResult = await filesResult
                const resultListFiles = newFullFilesList.map((item) => {
                    if (item.status != FileUploadStatusType.error) {
                        const resultItemIndex = resResult.findIndex((fileRes: any) => fileRes.id == item.id)
                        console.log(resultItemIndex)
                        if (resultItemIndex != -1) {
                            return { ...item, status: FileUploadStatusType.success }
                        }
                    }

                    return item
                })
                console.log(resultListFiles)
                setFiles(() => [...resultListFiles])
            } catch (err: any) {
                console.log(err)
            }
        }
    }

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
                <Dropzone 
                    formats={["pdf", "zip"]} 
                    upload={fileOnUpload} 
                    maxSize={20 * 1024 * 1024}
                />
                { files != null && files.length > 0 ?
                    <FilesLoaderQueue onStopFileLoading={onStopFileLoading} files={files} />
                : ''}
            </div>
        </Modal>
    )
}