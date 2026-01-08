
// Map backend vacancy status to frontend status
export const mapVacancyStatus = (status: string): 'draft' | 'published' | 'closed' => {
    if (status === 'Активно') return 'published';
    if (status === 'Закрыта') return 'closed';
    return 'draft';
}
  