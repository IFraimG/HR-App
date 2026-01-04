import { MainInfoSectionVacancy } from "./MainInfoSectionVacancy";
import { AdditionalSectionVacancy } from "./AdditionalSectionVacancy";
import { ContactsSectionVacancy } from "./ContactsSectionVacancy";
import { TestsSectionVacancy } from "./TestsSectionVacancy";
import { SectionKey } from "@entities/vacancy/model/store/useOptionsCreateVacancyStore";

export const RenderSectionContent = (sectionKey: SectionKey) => {
  switch (sectionKey) {
    case 'mainInfo':
      return <MainInfoSectionVacancy />
    case 'contacts':
      return <ContactsSectionVacancy />
    case 'additional':
      return <AdditionalSectionVacancy />
    default:
      return <TestsSectionVacancy />
  }
};