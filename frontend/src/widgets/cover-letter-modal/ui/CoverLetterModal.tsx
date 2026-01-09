import { Modal } from "@shared/ui/Modal";

interface CoverLetterModalProps {
    isOpen: boolean;
    onClose: () => void;
    coverLetter: string;
    candidateName: string;
}
  
export const CoverLetterModal = ({ isOpen, onClose, coverLetter, candidateName }: CoverLetterModalProps) => {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title={`Сопроводительное письмо: ${candidateName}`}>
        <div className="px-6 py-4">
          <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">{coverLetter}</p>
        </div>
      </Modal>
    );
}