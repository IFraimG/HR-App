import { Modal } from "@shared/ui/Modal";


interface CommentModalProps {
    isOpen: boolean;
    onClose: () => void;
    comment: string;
    candidateName: string;
}
  
export const CommentModal = ({ isOpen, onClose, comment, candidateName }: CommentModalProps) => {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title={`Комментарий: ${candidateName}`}>
        <div className="px-6 py-4">
          <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">{comment}</p>
        </div>
      </Modal>
    );
}  