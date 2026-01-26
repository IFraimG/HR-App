import { Modal } from "@shared/ui/Modal"


interface WorkAiDocsModalProps {
    isOpen: boolean
    closeModal: () => void
}
export const WorkAiDocsModal = ({ isOpen, closeModal }: WorkAiDocsModalProps) => {

    return (
        <Modal 
            title="Как работает модель оценки кандидата"
            isOpen={isOpen} 
            onClose={closeModal}
        >
            <div className="px-6 py-4">
                <div className="mt-2 mb-4 space-y-2">
                    <h2 className="text-lg font-bold">Как работает модель оценки кандидата?</h2>
                    <p className="text-justify text-sm">Модель оценивает кандидата по вакансии и формирует <span className="font-semibold">итоговый балл от 0 до 100</span>, опираясь на 4 критерия с фиксированными весами. Она сравнивает <span className="font-bold">навыки и опыт кандидата с требованиями вакансии</span>
                    {/* , а также обязательно учитывает <span className="font-semibold">результаты тестирования</span>, которые могут как подтвердить компетенции, так и существенно снизить итоговый результат при слабой сдаче.  */}
                    . Итоговая оценка рассчитывается <span className="font-semibold">не через взвешенную систему</span>, где разные источники информации (опыт, навыки) дают вклад в общий балл.</p>
                </div>
                <hr />
                <div className="my-4 space-y-2">
                    <h1 className="text-lg font-bold">Критерии оценки (веса)</h1>
                    <ul className="list-decimal px-4 text-sm">
                        <li><span className="font-semibold">Навыки — 30%.</span> Сравнение навыков кандидата с требованиями вакансии + глубина знаний.</li>
                        <li><span className="font-semibold">Опыт — 55%.</span> Релевантность опыта, длительность, сложность задач.</li>
                        {/* <li><span className="font-semibold">Тестирование — 30%.</span> Результаты теста как подтверждение знаний (усиливает или ослабляет общую оценку).</li> */}
                        <li><span className="font-semibold">Соответствие — 10%.</span> Насколько кандидат попадает в специфику именно этой вакансии.</li>
                        <li><span className="font-semibold">Доп. факторы — 5%.</span> Дополнительные компетенции, полезные для роли.</li>
                    </ul>
                </div>
                <hr />
                {/* <div className="my-4 space-y-2">
                    <h2 className="text-lg font-bold">Шкала итоговой оценки (0–100)</h2>
                    <ul className="list-disc px-4 text-sm">
                        <li><span className="font-semibold">0–50</span> — критическое несоответствие. Плохие результаты <span className="font-semibold">{`(<50)`}</span> и/или отсутствие ключевых навыков.</li>
                        <li><span className="font-semibold">51–70</span> — частичное соответствие. Средние результаты  <span className="font-semibold">(50–70)</span>, вероятно потребуется обучение.</li>
                        <li><span className="font-semibold">71–85</span> — хорошее соответствие. Хорошие результаты   <span className="font-semibold">(70+)</span>, большинство требований выполнено.</li>
                        <li><span className="font-semibold">86–100</span> — отличное соответствие. Отличные результаты  <span className="font-semibold">(80+)</span>, полное соответствие требованиям.</li>
                    </ul>
                </div> */}
                {/* <hr /> */}
                <div className="mb-2 mt-4 space-y-2">
                    <h2 className="text-lg font-bold">Что модель выдает на выходе?</h2>
                    <p className="text-sm">Модель формирует:</p>
                    <ul className="list-disc px-4 text-sm">
                        <li><span className="font-semibold">Score:</span> число <span className="font-semibold">0–100</span></li>
                        <li><span className="font-semibold">Reason:</span> короткое объяснение, (2–3 предложения, до 200 символов).</li>
                    </ul>
                </div>
            </div>
        </Modal>
    )
}