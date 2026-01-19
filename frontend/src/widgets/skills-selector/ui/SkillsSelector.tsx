import { useState, useRef, useEffect } from 'react';
import { Chip } from '@shared/ui/Chip';
import { cn } from '@shared/lib';
import { symbolsConstraints } from '@shared/config/symbolsConstraints';

interface SkillsSelectorProps {
  selectedSkills: string[];
  availableSkills: string[];
  onChange: (skills: string[]) => void;
  error?: string;
}

export const SkillsSelector = ({
  selectedSkills,
  availableSkills,
  onChange,
  error,
}: SkillsSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    if (isOpen) {
      // Use click event instead of mousedown to avoid conflicts with skill selection
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isOpen]);

  const filteredSkills = availableSkills.filter(
    (skill) =>
      !selectedSkills.includes(skill) &&
      skill.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleSkill = (skill: string) => {
    // if (selectedSkills.includes(skill)) {
    //   onChange(selectedSkills.filter((s) => s !== skill));
    // } else {
    //   onChange([...selectedSkills, skill]);
    // }
    const lenghtOfSymbols = selectedSkills.reduce(((acc, current) => acc + current.length), 0)
    if (lenghtOfSymbols + skill.length > symbolsConstraints.vacancySkills) alert("Вы превысили количество символов при добавлении навыков")
    else onChange([...selectedSkills, skill]);

  };

  const handleRemoveSkill = (skill: string) => {
    onChange(selectedSkills.filter((s) => s !== skill));
  };

  const changeSkillInput = (value: string) => setSearchQuery(value)

  const pushNewSkill = (value: string) => {
    handleToggleSkill(value);
    changeSkillInput('');
  }

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">Навыки</label>
      
      {/* Selected Skills */}
      {selectedSkills.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selectedSkills.map((skill) => (
            <Chip
              key={skill}
              variant="primary"
              size="sm"
              className="cursor-pointer"
              onClick={() => handleRemoveSkill(skill)}
            >
              {skill} ×
            </Chip>
          ))}
        </div>
      )}

      {/* Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className={cn(
            'flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
            error && 'border-red-500 focus-visible:ring-red-500'
          )}
        >
          <span className="text-gray-400">
            {/* {selectedSkills.length === 0 ? 'Выберите навыки...' : 'Добавить навыки'} */}
          </span>
        </button>

        {isOpen && (
          <div 
            className="absolute z-50 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg max-h-60 overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-2 border-b border-gray-200">
              <input
                type="text"
                placeholder="Поиск навыков..."
                value={searchQuery}
                onChange={(e) => changeSkillInput(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="w-full h-8 rounded-md border border-gray-300 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
            <div className="py-1">
              {filteredSkills.length === 0 ? (
                <div className="px-3 py-2 text-sm text-gray-500">Навыки не найдены</div>
                // <div 
                // className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                // onClick={(e) => {
                //   if (searchQuery.length > 0) {
                //     e.stopPropagation()
                     // TEMPORARILY NOT USED
                //     // pushNewSkill(searchQuery)
                //   }
                // }}>
                //   {/* Добавить навык: <span className="text-blue-500">{searchQuery}</span> */}
                // </div>
              ) : (
                filteredSkills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      pushNewSkill(skill)
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    {skill}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

