
import { Button } from "@shared/ui/Button"
import { FileResumeLoad } from "./FileResumeLoad"
import { FileUpload } from "@features/import-resume"

interface FilesLoaderQueueProps {
    files: FileUpload[]
    onStopFileLoading: () => void
}
export const FilesLoaderQueue = ({ files, onStopFileLoading }: FilesLoaderQueueProps) => {

    return (
        <div className="w-full mt-5 mb-12">
            <h2 className="text-lg font-bold">Очередь загрузки</h2>
            { files != null && files.length > 0 ? files.map((fileItem: FileUpload, index: number) => {
                return (
                    <FileResumeLoad 
                        key={fileItem.file.name + index}
                        fileItem={fileItem} 
                    />
                )
            })
            : ''}
            {/* float..cringe... */}
            <Button 
                className="w-32 text-lg float-right"
                onClick={ () => onStopFileLoading() }
            >Готово</Button>
        </div>
    )
}