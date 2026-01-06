import { Application } from "./Application";
import { Candidate, Resume } from "@entities/user";

export interface CandidateProfile extends Candidate {
    resumes: Resume[];
    applications: Application[];
}