import { CandidateListItem } from "./CandidateListItem";

export interface CandidateListResponse {
    items: CandidateListItem[];
    total: number;
    page: number;
    pageSize: number;
}