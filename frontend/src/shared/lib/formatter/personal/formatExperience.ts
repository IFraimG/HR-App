
export const formatExperience = (months: number | null): string => {
    if (months === null || months === 0) return '—';
    
    const totalMonths = Math.floor(months);
    const years = Math.floor(totalMonths / 12);
    const remainingMonths = totalMonths % 12;
    
    const parts: string[] = [];
    
    // Format years
    if (years > 0) {
      if (years === 1) {
        parts.push('1 год');
      } else if (years >= 2 && years <= 4) {
        parts.push(`${years} года`);
      } else {
        parts.push(`${years} лет`);
      }
    }
    
    // Format months
    if (remainingMonths > 0) {
      if (remainingMonths === 1) {
        parts.push('1 месяц');
      } else if (remainingMonths >= 2 && remainingMonths <= 4) {
        parts.push(`${remainingMonths} месяца`);
      } else {
        parts.push(`${remainingMonths} месяцев`);
      }
    }
    
    // If no years and no months (shouldn't happen, but handle edge case)
    if (parts.length === 0) {
      return '—';
    }
    
    return parts.join(' ');
}  