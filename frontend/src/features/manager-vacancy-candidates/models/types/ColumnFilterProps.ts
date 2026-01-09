
export interface ColumnFilterProps {
    columnKey: string
    onFilterChange: (columnKey: string, filters: any) => void
    currentFilters?: any
}