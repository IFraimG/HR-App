import { Resume } from "@entities/user";
import { User } from "./User"

export interface Candidate extends User {
    role: 'candidate';
    resumes?: Resume[];
  }
  