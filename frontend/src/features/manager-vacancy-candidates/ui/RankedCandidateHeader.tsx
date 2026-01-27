import { useRef } from "react";
import { FilterSettingsInterface } from "@features/manager-vacancy-candidates";


interface RankedCandidateHeaderProps {
    openFilter: FilterSettingsInterface | null
    setOpenFilter: (filter: FilterSettingsInterface | null) => void
}
export const RankedCandidateHeader = ({ openFilter, setOpenFilter }: RankedCandidateHeaderProps) => {
    const filterButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    const handleFilterClick = (column: string, event: React.MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        const button = filterButtonRefs.current[column];
        if (!button) return;
    
        const rect = button.getBoundingClientRect();
        const position = {
          top: rect.bottom + window.scrollY + 4,
          left: rect.left + window.scrollX,
        };
    
        if (openFilter?.column === column) {
          setOpenFilter(null);
        } else {
          setOpenFilter({ column, position });
        }
    };

    return (
        <thead className="bg-gray-50">
            <tr>
                <th
                    scope="col"
                    className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                Email
                </th>
                <th
                    scope="col"
                    className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                <div className="flex items-center gap-1">
                    <span>Опыт</span>
                    <button
                        type="button"
                        ref={(el) => (filterButtonRefs.current['experience'] = el)}
                        onClick={(e) => handleFilterClick('experience', e)}
                        className="p-0.5 hover:bg-gray-200 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label="Фильтр по опыту"
                    >
                    <svg
                        className="w-3 h-3 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                        />
                    </svg>
                    </button>
                </div>
                </th>
                <th
                    scope="col"
                    className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                <div className="flex items-center gap-1">
                    <span>Match</span>
                    <button
                        type="button"
                        ref={(el) => (filterButtonRefs.current['match'] = el)}
                        onClick={(e) => handleFilterClick('match', e)}
                        className="p-0.5 hover:bg-gray-200 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label="Фильтр по match score"
                    >
                    <svg
                        className="w-3 h-3 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                        />
                    </svg>
                    </button>
                </div>
                </th>
                {/* <th
                    scope="col"
                className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                    Cтатус
                </th> */}
                {/* <th
                    scope="col"
                className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                <div className="flex items-center gap-1">
                    <span>Навыки</span>
                    <button
                        type="button"
                        ref={(el) => (filterButtonRefs.current['skills'] = el)}
                        onClick={(e) => handleFilterClick('skills', e)}
                        className="p-0.5 hover:bg-gray-200 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label="Фильтр по навыкам"
                    >
                    <svg
                        className="w-3 h-3 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                        />
                    </svg>
                    </button>
                </div>
                </th> */}
                {/* <th
                    scope="col"
                    className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                    Письмо
                </th> */}
                <th
                    scope="col"
                    className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                >
                    Комментарий
                </th>
                <th
                    scope="col"
                    className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 w-48 min-w-[192px]"
                >
                    Действия
                </th>
            </tr>
        </thead>
    )
}