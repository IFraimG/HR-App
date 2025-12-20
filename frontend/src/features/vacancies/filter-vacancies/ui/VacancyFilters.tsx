import { Input } from '@shared/ui/Input';
import type { VacancyFilters } from '@entities/vacancy';

interface VacancyFiltersProps {
  filters: VacancyFilters;
  onFiltersChange: (filters: VacancyFilters) => void;
}

export const VacancyFilters = ({ filters, onFiltersChange }: VacancyFiltersProps) => {
  return (
    <div className="space-y-4">
      <Input
        placeholder="Поиск вакансий..."
        value={filters.search || ''}
        onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
      />
      {/* Additional filters can be added here */}
    </div>
  );
};

