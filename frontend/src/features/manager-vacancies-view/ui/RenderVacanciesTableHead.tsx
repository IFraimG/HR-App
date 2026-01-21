
export const RenderVacanciesTableHead = () => {

    return (
        <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Вакансия
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500"></th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Просмотры
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Отклики
              </th>
              <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase text-gray-500">
                Истекает
              </th>
            </tr>
        </thead>
    )
}