

export const CandidateSettingsLoader = () => {
    return (
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Настройки</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
              <div className="h-32 bg-gray-200 animate-pulse rounded-lg" />
            </div>
            <div className="lg:col-span-1" />
          </div>
        </div>
    )
}