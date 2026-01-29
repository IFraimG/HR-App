import { useResume } from "@entities/resume";
import { useVacancyLanguages } from "@entities/vacancy";
import { formatDate, formatEducationLevel, formatEmploymentType, formatLanguageProficiency, formatSalary } from "@shared/lib";
import { Modal } from "@shared/ui/Modal";
import { VacancyForSupportModal } from "./VacancyForSupportModal";
import { useState } from "react";
import { LogsForSupport } from "@shared/api";


interface ResumeModalProps {
    isOpen: boolean;
    onClose: () => void;
    resumeId: string | null;
    candidateName: string;
    supportData: LogsForSupport | null
}
  
export const ResumeModal = ({ isOpen, onClose, resumeId, candidateName, supportData }: ResumeModalProps) => {
    const { data: resume, isLoading, error } = useResume(resumeId || '');
    const { data: languages } = useVacancyLanguages();
console.log("resume", resume)
    const [vacancyForSupportModal, setVacancyForSupportModal] = useState<boolean>(false);

    const getLanguageName = (languageId: string) => {
      const language = languages?.find((lang) => lang.id === languageId);
      return language?.label || languageId;
    };
  
    const openVacancyForSupportModal = () => {
      setVacancyForSupportModal(true)
    }

    console.log(supportData)
    return (
      <Modal 
        isOpen={isOpen} 
        onClose={onClose} 
        title={`Резюме: ${candidateName}`}
        actionButtonText="Данные для поддержки"
        actionButtonHandle={openVacancyForSupportModal}
      >
        <div className="px-6 py-4">
          {isLoading && (
            <div className="text-center py-8 text-gray-500">Загрузка резюме...</div>
          )}
          
          {error && (
            <div className="text-center py-8 text-red-600">
              Ошибка загрузки резюме: {error instanceof Error ? error.message : String(error)}
            </div>
          )}
          
          {!isLoading && !error && resume && (
            <>
            <VacancyForSupportModal
              isOpen={vacancyForSupportModal} 
              onClose={() => setVacancyForSupportModal(false)} 
              supportData={supportData}
            />
            <div className="space-y-6">
              {/* Personal Information */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-900">Личная информация</h3>
                <div className="space-y-2">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Должность</label>
                    <p className="text-gray-900">{resume.positionTitle || 'Не указано'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Телефон</label>
                    <p className="text-gray-900">{resume.phone || 'Не указано'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <p className="text-gray-900">{resume.email || 'Не указано'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Гражданство</label>
                    <p className="text-gray-900">{resume.citizenship || 'Не указано'}</p>
                  </div>
                </div>
              </div>

              {/* TestsResults */}
              {/* <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">Результаты тестирования</h3>
                {supportData?.request_data.test.questions.map((item: {question: string, answer: string}, index: number) => {
                    return (
                      <div className="space-y-3" key={ index }>
                        <p>
                          <span className="text-sm font-semibold">Вопрос:</span> {item.question}
                        </p>
                        <p>
                          <span className="text-sm font-semibold">Ответ:</span> {item.answer}
                        </p>
                        <hr />
                      </div>
                    )
                  })
                }
              </div> */}

              {/* About */}
              {resume.about && (
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-900">О себе</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{resume.about}</p>
                </div>
              )}
  
              {/* Salary and Employment */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">Условия работы</h3>
                <div className="space-y-2">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Желаемая зарплата</label>
                    <p className="text-gray-900">{formatSalary(resume.salary)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Тип занятости</label>
                    <p className="text-gray-900">{formatEmploymentType(resume.employmentType)}</p>
                  </div>
                </div>
              </div>
  
              {/* Skills */}
              {resume.skills && resume.skills.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-900">Навыки</h3>
                  <div className="flex flex-wrap gap-2">
                    {resume.skills.map((skill) => (
                      // <span
                      //   key={skill}
                      //   className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                      // >
                      //   {skill}
                      // </span>
                      <span
                      key={skill}
                      className="py-1 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                    ))}
                  </div>
                </div>
              )}
  
              {/* Education */}
              {resume.education && (
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-900">Образование</h3>
                  <div className="space-y-2">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Уровень образования</label>
                      <p className="text-gray-900">{formatEducationLevel(resume.education.level)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Учебное заведение</label>
                      <p className="text-gray-900">{resume.education.institution || 'Не указано'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Факультет</label>
                      <p className="text-gray-900">{resume.education.faculty || 'Не указано'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Специальность</label>
                      <p className="text-gray-900">{resume.education.specialization || 'Не указано'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Год окончания</label>
                      <p className="text-gray-900">{resume.education.graduationYear || 'Не указано'}</p>
                    </div>
                  </div>
                </div>
              )}
  
              {/* Languages */}
              {resume.languages && resume.languages.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-900">Языки</h3>
                  <div className="space-y-2">
                    {resume.languages.map((lang) => (
                      <div key={lang.id} className="flex items-center justify-between">
                        <span className="text-gray-900">{getLanguageName(lang.languageId)}</span>
                        <span className="text-gray-600">{formatLanguageProficiency(lang.proficiency)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
  
              {/* Work Experience */}
              {/* temporarily */}
              <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-900">Опыт работы</h3>
                  <div className="space-y-4">
                    { (resume.work_demo_experience != null && resume.work_demo_experience.length > 0) ?
                      resume.work_demo_experience.map((exp) => {

                        return (<p key={exp}>{exp}</p>)
                      }
                    )
                    : ''}
                  </div>
              </div>
{/* 
              {resume.experiences && resume.experiences.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-900">Опыт работы</h3>
                  <div className="space-y-4">
                    {resume.experiences.map((exp) => (
                      <div key={exp.id} className="border-l-2 border-blue-500 pl-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="text-base font-semibold text-gray-900">{exp.position}</h4>
                            <p className="text-gray-700">{exp.companyName}</p>
                            <p className="text-sm text-gray-500">{exp.city}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">
                              {formatDate(exp.startDate)} - {exp.isCurrentJob ? 'по настоящее время' : formatDate(exp.endDate)}
                            </p>
                          </div>
                        </div>
                        {exp.description && (
                          <p className="text-gray-700 mt-2 whitespace-pre-wrap text-sm">{exp.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )} */}
            </div>
            </>
          )}
        </div>
      </Modal>
    );
}