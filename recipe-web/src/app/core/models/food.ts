import { Flag } from './flags';
import { NutritionValue } from './nutrition-value';
import { Photo } from './photo';

export interface Food {
  id: string;
  name: string;
  photos?: Photo[];
  nutritionValue: NutritionValue;
  flags?: Flag[];
  creationDate?: Date;
  editDate?: Date;
}
