
import { Button } from "@shared/ui/Button"
import { FileResumeLoad } from "./FileResumeLoad"

interface FilesLoaderQueueProps {
    files: File[] | null
    onStopFileLoading: () => void
}
export const FilesLoaderQueue = ({ files, onStopFileLoading }: FilesLoaderQueueProps) => {
    console.log(files)

    return (
        <div className="w-full relative mt-5 mb-20">
            <h2 className="text-lg font-bold">Очередь загрузки</h2>
            { files != null ? files.map((file: File, index: number) => {
                return (
                    <FileResumeLoad 
                        key={file.name + index}
                        file={file} 
                    />
                )
            })
            : ''}
            <Button 
                className="w-32 text-lg absolute right-0 bottom--10"
                onClick={ () => onStopFileLoading() }
            >Готово</Button>
        </div>
    )
}