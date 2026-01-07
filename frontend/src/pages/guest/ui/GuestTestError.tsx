import { Button } from "@shared/ui/Button"
import { useNavigate } from "react-router-dom";

interface GuestTestErrorProps {
  tokenError: string | null
}

export const GuestTestError = ({ tokenError }: GuestTestErrorProps) => {
  const navigate = useNavigate()

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg
                  className="h-6 w-6 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Ошибка доступа</h3>
              <p className="text-sm text-gray-600 mb-6">{tokenError}</p>
              <Button onClick={() => navigate('/')} variant="outline">
                На главную
              </Button>
            </div>
          </div>
        </div>
    )
}