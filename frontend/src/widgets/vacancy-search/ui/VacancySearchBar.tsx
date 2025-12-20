import { useState } from 'react';
import { Input } from '@shared/ui/Input';
import { Button } from '@shared/ui/Button';

interface VacancySearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export const VacancySearchBar = ({
  onSearch,
  placeholder = 'Поиск вакансий',
}: VacancySearchBarProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  const handleSearch = () => {
    onSearch(searchQuery);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <div className="flex-1">
        <Input
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full"
        />
      </div>
      <Button
        type="submit"
        onClick={handleSearch}
        className="bg-color-1 hover:bg-color-1/90 text-white px-6"
      >
        Найти
      </Button>
    </form>
  );
};

