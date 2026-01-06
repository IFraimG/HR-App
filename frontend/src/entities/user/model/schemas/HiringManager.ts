import { User } from "./User";

export interface HiringManager extends User {
    role: 'hiring_manager';
    organizationId?: string;
}