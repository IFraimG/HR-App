
import { fetchTestFull } from "@entities/test";
import { LogsForSupport } from "@shared/api";
import { copyTextToBuffer } from "@shared/lib";
import { useAlert } from "@shared/ui/Alert";
import { Card, CardContent } from "@shared/ui/Card";
import { Modal } from "@shared/ui/Modal";
// import { useEffect } from "react";
// import { SuccessAlert } from "@shared/ui/SuccessAlert";


interface VacancyForSupportModalProps {
    isOpen: boolean
    onClose: () => void
    supportData: LogsForSupport | null

}
  
export const VacancyForSupportModal = ({ isOpen, onClose, supportData }: VacancyForSupportModalProps) => {
    const { showAlert } = useAlert()

    const supportDataJSON = JSON.stringify(supportData, null, 2)

    const getTextToBuffer = async () => {
      const isSuccessful = await copyTextToBuffer(supportDataJSON)
      showAlert("success", "Скопировано!", "Вы успешно скопировали описание вакансии в буфер обмен.")
      // изменить
      if (isSuccessful) showAlert("success", "Скопировано!", "Вы успешно скопировали описание вакансии в буфер обмен.")
    }



    return (
      <Modal 
        isOpen={isOpen} 
        onClose={onClose} 
        title={`Данные для поддержки`}
        actionButtonText="Скопировать в буфер обмена"
        actionButtonHandle={getTextToBuffer}>
        <Card className="m-4">
            <CardContent className="p-6 max-w-200 whitespace-pre-wrap">
            { supportDataJSON != null && supportDataJSON.length > 0 ?
              <pre 
                className="
                  bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto text-sm
                  [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-green-400 [&::-webkit-scrollbar-track]:bg-gray-900
                ">
                <code className="whitespace-pre">
                  {supportDataJSON}
                </code>
              </pre>
            : '' }
            </CardContent>
        </Card>
      </Modal>
    );
}