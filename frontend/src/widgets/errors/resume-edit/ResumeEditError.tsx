import { Button } from "@shared/ui/Button"
import { useNavigate } from "react-router-dom";


export const ResumeEditError = () => {
    const navigate = useNavigate()

    return (
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 mb-4">Ошибка при загрузке резюме</p>
          <Button variant="outline" onClick={() => navigate('/candidate/resumes')}>
            Вернуться к списку резюме
          </Button>
        </div>
    )
}