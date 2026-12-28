import { Flag } from './flags';
import { NutritionValue } from './nutrition-value';

export interface Food {
  id: string;
  name: string;
  photos?: (File | string)[];
  nutritionValue: NutritionValue;
  flags?: Flag[];
  creationDate?: Date;
  editDate?: Date;
}
