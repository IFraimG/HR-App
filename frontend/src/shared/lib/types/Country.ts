import { City } from "@shared/lib";

export interface Country {
    value: string;
    label: string;
    cities: City[];
}