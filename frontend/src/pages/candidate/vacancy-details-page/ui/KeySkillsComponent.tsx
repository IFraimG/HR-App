import { Vacancy } from "@entities/vacancy";
import { Card, CardContent } from "@shared/ui/Card"

interface KeySkillsProps {
    vacancy: Vacancy
}
  

export const KeySkillsComponent = ({ vacancy }: KeySkillsProps) => {

    return (
        <Card>
            <CardContent className="p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Ключевые навыки</h2>
            <div className="flex flex-wrap gap-2">
                {vacancy.keySkills?.map((skill, index) => (
                <span
                    key={index}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-full text-sm font-medium transition-colors"
                >
                    {skill}
                </span>
                ))}
            </div>
            </CardContent>
        </Card>
    )
}