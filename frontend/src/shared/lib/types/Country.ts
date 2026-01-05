import { City } from "./City";

export interface Country {
    value: string;
    label: string;
    cities: City[];
}