import { Dropzone } from "@shared/ui/Dropzone"
import { Modal } from "@shared/ui/Modal"


interface ImportResumeModalProps {
    isOpen: boolean,
    onClose: () => void
}
export const ImportResumeModal = ({ isOpen, onClose }: ImportResumeModalProps) => {

    const fileOnUpload = () => {

    }

    return (
        <Modal 
            title="Загрузка резюме"
            isOpen={ isOpen }
            onClose={ onClose }
        >
            <div className="px-6 py-4">
                <Dropzone formats={["pdf", "zip"]} upload={fileOnUpload} />
            </div>

        </Modal>
    )
}