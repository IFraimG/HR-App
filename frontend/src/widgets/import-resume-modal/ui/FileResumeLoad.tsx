import { formatShortTitle } from "@shared/lib"
import { Card, CardContent } from "@shared/ui/Card"
import { useState } from "react"

enum StatusType {
    success = "success",
    loading = "loading",
    error = "error"
}

interface FileResumeLoadProps {
    file: File
}
export const FileResumeLoad = ({ file }: FileResumeLoadProps) => {
    const [progress, setProgress] = useState<number>(10)
    const [status, setStatus] = useState<StatusType>(StatusType.success)

    return (
        <Card className="bg-gray-100 pt-2 my-4">
            <CardContent className="flex justify-between items-center">
                <div className="max-w-52">
                    <h2 className="text-md">{ formatShortTitle(file.name) }</h2>
                    { status == StatusType.loading ? <p className="mt-2 text-sm text-gray-400">Загрузка... { progress }%</p> : '' }
                    { status == StatusType.success ? <p className="text-sm text-green-600 text-nowrap">Резюме загружены - найдете их в разделе "Кандидаты"</p> : '' }
                    { status == StatusType.error ? <p className="text-sm text-red-600 text-nowrap">При загрузке возникла ошибка</p> : '' }
                </div>
                { status == StatusType.loading ?
                    <progress 
                        id="loadFile" 
                        max="100" 
                        value={progress}
                        className="w-96 ml-10"
                    >
                        { progress + '%'}
                    </progress>
                : '' }
                
                <div className="w-6 h-6">
                    { status == StatusType.success ?
                        <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="24" height="24" viewBox="0 0 48 48">
                            <path fill="#c8e6c9" d="M44,24c0,11.045-8.955,20-20,20S4,35.045,4,24S12.955,4,24,4S44,12.955,44,24z"></path><path fill="#4caf50" d="M34.586,14.586l-13.57,13.586l-5.602-5.586l-2.828,2.828l8.434,8.414l16.395-16.414L34.586,14.586z"></path>
                        </svg>   
                    : ''}
                    { status == StatusType.error ?
                        <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="24" height="24" viewBox="0 0 40 40">
                        <path fill="#f78f8f" d="M20,38.5C9.799,38.5,1.5,30.201,1.5,20S9.799,1.5,20,1.5S38.5,9.799,38.5,20S30.201,38.5,20,38.5z"></path><path fill="#c74343" d="M20,2c9.925,0,18,8.075,18,18s-8.075,18-18,18S2,29.925,2,20S10.075,2,20,2 M20,1 C9.507,1,1,9.507,1,20s8.507,19,19,19s19-8.507,19-19S30.493,1,20,1L20,1z"></path><path fill="#fff" d="M18.5 10H21.5V30H18.5z" transform="rotate(-134.999 20 20)"></path><path fill="#fff" d="M18.5 10H21.5V30H18.5z" transform="rotate(-45.001 20 20)"></path>
                        </svg>
                    : ''}
                </div>
            </CardContent>
        </Card>
    )


}