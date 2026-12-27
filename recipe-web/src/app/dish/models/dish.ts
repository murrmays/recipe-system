import { Flag } from '../../core/models/flags';
import { NutritionValue } from '../../core/models/nutrition-value';
import { WeightInGrams } from '../../core/models/weight-in-grams';
import { DishCategory } from './dish-category';
import { DishIngredient } from './dish-ingredient';

export interface Dish {
  id: string;
  name: string;
  photos?: (File | string)[];
  nutritionValue: NutritionValue;
  ingredients: DishIngredient[];
  portionSize: WeightInGrams;
  category: DishCategory;
  flags?: Flag[];
  creationDate?: Date;
  editDate?: Date;
}

export type DishDraft = Omit<Dish, 'id' | 'creationDate' | 'editDate'>;
