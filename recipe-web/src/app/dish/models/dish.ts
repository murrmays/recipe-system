import { Food } from '../../core/models/food';
import { WeightInGrams } from '../../core/models/weight-in-grams';
import { DishCategory } from './dish-category';
import { DishIngredient } from './dish-ingredient';

export interface Dish extends Food {
  ingredients: DishIngredient[];
  portionSize: WeightInGrams;
  category: DishCategory;
}

export type DishDraft = Omit<Dish, 'id' | 'creationDate' | 'editDate'>;
