import { useGuestTestMainStore } from '@entities/guest-test/store/useGuestTestMainStore';
import { Button } from '@shared/ui/Button';
import { Modal } from '@shared/ui/Modal';
import { useNavigate } from 'react-router-dom';

interface SuccessModalProps {
    isSuccessModalOpen: boolean
    setIsSuccessModalOpen: (isSuccessModalOpen: boolean) => void
}

export const SuccessModal = ({ isSuccessModalOpen, setIsSuccessModalOpen }: SuccessModalProps) => {
    const navigate = useNavigate()
    const clearState = useGuestTestMainStore((state) => state.clearState)

    const handleSuccessModalClose = () => {
        setIsSuccessModalOpen(false);
        clearState();
        // Optionally redirect to a thank you page or vacancy list
        navigate('/');
    };

    return (
        <Modal
            isOpen={isSuccessModalOpen}
            onClose={handleSuccessModalClose}
            title="Спасибо за отклик!"
            className="max-w-md"
        >
            <div className="px-6 py-4">
            <div className="text-center mb-6">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                <svg
                    className="h-8 w-8 text-green-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                    />
                </svg>
                </div>
                <p className="text-gray-700 mb-2">
                Ваш тест успешно отправлен! Мы рассмотрим вашу заявку и свяжемся с вами в ближайшее
                время через HH или лично.
                </p>
                {/* <p className="text-sm text-gray-500">
                Для отслеживания статуса отклика вы можете зарегистрировать аккаунт.
                </p> */}
            </div>
            <div className="flex gap-3">
                <Button
                onClick={handleSuccessModalClose}
                variant="outline"
                className="flex-1"
                >
                Закрыть
                </Button>
            </div>
            </div>
        </Modal>
    )
}


