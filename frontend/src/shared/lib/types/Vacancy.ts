// Смотри, не перепутай!
import { Location, Organization } from "@shared/lib";

export interface Vacancy {
    id: string;
    title: string;
    description: string;
    descriptionHtml?: string;
    requirements: string[];
    organizationId: string;
    organizationName?: string;
    organization?: Organization;
    salaryLabel: string;
    salaryInfo?: {
      from: number;
      to: number;
      currency: 'RUB' | 'EUR' | 'USD';
      type: 'gross' | 'net';
    };
    district: string;
    isFavorite: boolean;
    status: 'draft' | 'published' | 'closed';
    createdAt: string;
    updatedAt: string;
    // Extended fields for details page
    experience?: string; // e.g. "3–6 лет"
    employmentType?: string; // e.g. "Полная занятость" / "Частичная занятость"
    contractType?: string; // Оформление, e.g. "Оформление по ТК РФ"
    schedule?: string; // e.g. "Полный день"
    workingHours?: string; // e.g. "с 9:00 до 18:00"
    workFormat?: string; // e.g. "Офис", "Удаленно", "Гибрид"
    publicationDate?: string;
    keySkills?: string[];
    location?: Location;
    test_id?: number;
    test_data?: Record<string, any>;
  }

  export interface VacancyFilters {
    search?: string;
    organizationId?: string;
    status?: Vacancy['status'];
  }