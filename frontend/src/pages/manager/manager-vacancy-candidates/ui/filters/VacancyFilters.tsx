import { VacancyFilters } from '@shared/lib';
import { Input } from '@shared/ui/Input';

interface VacancyFiltersProps {
  filters: VacancyFilters;
  onFiltersChange: (filters: VacancyFilters) => void;
}

// NOT USED
export const VacancyFiltersComponent = ({ filters, onFiltersChange }: VacancyFiltersProps) => {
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

