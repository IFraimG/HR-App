import { Resume } from "@entities/resume"
import { Button } from "@shared/ui/Button"

interface MyResumeHeaderProps {
    isLoadingResumes: boolean
    resumes: Resume[] | undefined
    isPending: boolean
    handleCreateResume: () => void
}

export const MyResumeHeader = ({ isLoadingResumes, isPending, resumes, handleCreateResume }: MyResumeHeaderProps) => {
    return (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">Мои резюме</h1>
            {!isLoadingResumes && resumes && resumes.length > 0 ? (
            <div className="w-full sm:w-auto">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm font-medium text-blue-900 mb-2">
                    Резюме уже создано — второе резюме не требуется
                </p>
                <p className="text-sm text-blue-700">
                    Если требуется помощь или консультация — свяжитесь с поддержкой, мы подскажем и доведём до результата.
                </p>
                </div>
            </div>
            ) : (
            <div className="flex gap-3 flex-wrap">
                <Button
                size="sm"
                onClick={handleCreateResume}
                isLoading={isPending}
                >
                Создать резюме
                </Button>
            </div>
            )}
        </div>
    )
}