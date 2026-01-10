import { useState } from "react";
import { RangeSlider } from "@shared/ui/RangeSlider";
import { ColumnFilterProps } from "@features/manager-vacancy-candidates";

export const ExperienceFilter = ({ onFilterChange, currentFilters }: ColumnFilterProps) => {
    const minDefault = 0;
    const maxDefault = 20;
    const [range, setRange] = useState<[number, number]>([
      currentFilters?.min !== undefined ? currentFilters.min : minDefault,
      currentFilters?.max !== undefined ? currentFilters.max : maxDefault,
    ]);
  
    const handleRangeChange = (newRange: [number, number]) => {
      setRange(newRange);
      onFilterChange('experience', {
        min: newRange[0] !== minDefault ? newRange[0] : undefined,
        max: newRange[1] !== maxDefault ? newRange[1] : undefined,
      });
    };
  
    return (
      <div className="space-y-3">
        <div className="text-xs font-semibold text-gray-700 mb-2">Опыт (лет)</div>
        <RangeSlider
          min={minDefault}
          max={maxDefault}
          step={0.5}
          value={range}
          onChange={handleRangeChange}
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>{range[0]} лет</span>
          <span>{range[1]} лет</span>
        </div>
      </div>
    );
}