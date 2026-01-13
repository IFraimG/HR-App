
import { DataFromLogsForSupport } from "@shared/api";
import { copyTextToBuffer } from "@shared/lib";
import { Card, CardContent } from "@shared/ui/Card";
import { Modal } from "@shared/ui/Modal";
// import { SuccessAlert } from "@shared/ui/SuccessAlert";


interface VacancyForSupportModalProps {
    isOpen: boolean
    onClose: () => void
    supportData: DataFromLogsForSupport | null

}
  
export const VacancyForSupportModal = ({ isOpen, onClose, supportData }: VacancyForSupportModalProps) => {

    const supportDataJSON = JSON.stringify(supportData, null, 2)

    const getTextToBuffer = async () => {
      const isSuccessful = await copyTextToBuffer(supportDataJSON)
      // изменить
      if (isSuccessful) alert("Вы успешно скопировали описание вакансии в буфер обмен.")
    }

    return (
      <Modal 
        isOpen={isOpen} 
        onClose={onClose} 
        title={`Данные для поддержки`}
        actionButtonText="Скопировать в буфер обмена"
        actionButtonHandle={getTextToBuffer}>
        {/* <div className="px-6 py-4">
          <p>{ supportData?.vacancy.description }</p>
        </div> */}
        <Card>
            <CardContent className="p-6 max-w-200 whitespace-pre-wrap">
            { supportDataJSON.length > 0 ?
              <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto text-sm">
                <code className="whitespace-pre">
                  {supportDataJSON}
                </code>
              </pre>
            : '' }

              {/* <h1 className="py-2">Название: {supportData?.vacancy.title}</h1>
              <hr />
              <div className="py-2">
                <span>Описание:</span>
                <div
                  className="py-2 text-gray-700 space-y-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-gray-900 [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:first:mt-0 [&_ul]:list-disc [&_ul]:ml-6 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:ml-6 [&_ol]:space-y-2 [&_p]:mb-4 [&_p]:leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: supportData?.vacancy.description }}
                ></div>
              </div>
              <hr />
              <div className="py-4">
                <h3>Навыки: {supportData?.vacancy.skills}</h3>
              </div> */}
            </CardContent>
          </Card>

        {/* <SuccessAlert
          title="Успешно!"
          description="Вы успешно скопировали описание вакансии в буфер обмен." 
        /> */}

      </Modal>
    );
}