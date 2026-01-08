

export const GuestTestLoading = () => {

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4" />
            <p className="text-gray-600">Загрузка...</p>
          </div>
        </div>
      );
}