
// Преобразование статуса backend в статус frontend
export const mapStatus = (status: string): 'draft' | 'published' | 'closed' => {
    if (status === 'Активно') return 'published';
    if (status === 'Закрыта') return 'closed';
    return 'draft';
};