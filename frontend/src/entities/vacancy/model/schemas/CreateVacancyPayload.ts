import { VacancyAdditionalPayload, VacancyContactsPayload, VacancyMainInfoPayload, VacancySelectionPayload } from "@entities/vacancy"

export interface CreateVacancyPayload {
    mainInfo: VacancyMainInfoPayload
    contacts: VacancyContactsPayload
    additional: VacancyAdditionalPayload
    selection: VacancySelectionPayload
}
