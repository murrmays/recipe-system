import { Flag } from "./flags";

export interface FoodFilter<TCategory>{
    categories?: TCategory[];
    flags?: Flag[];
    search?: string;
}