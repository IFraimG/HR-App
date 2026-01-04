import { VacancyAdditionalPayload } from "./VacancyAdditionalPayload";
import { VacancyContactsPayload } from "./VacancyContactsPayload";
import { VacancyMainInfoPayload } from "./VacancyMainInfoPayload";
import { VacancySelectionPayload } from "./VacancySelectionPayload";

export interface CreateVacancyPayload {
    mainInfo: VacancyMainInfoPayload
    contacts: VacancyContactsPayload
    additional: VacancyAdditionalPayload
    selection: VacancySelectionPayload
}
