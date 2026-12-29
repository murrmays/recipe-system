import { FoodFilter } from '../../core/models/food-filter';
import { DishCategory } from './dish-category';

export interface DishFilter extends FoodFilter<DishCategory> {}
