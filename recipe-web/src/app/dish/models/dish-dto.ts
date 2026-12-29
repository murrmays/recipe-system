import { Flag } from '../../core/models/flags';
import { Photo } from '../../core/models/photo';
import { WeightInGrams } from '../../core/models/weight-in-grams';
import { Dish } from './dish';
import { DishCategory } from './dish-category';
import { DishIngredient } from './dish-ingredient';

export interface DishDto {
  id: string;
  name: string;
  photos?: Photo[];
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  ingredients: DishIngredient[];
  portionSize: WeightInGrams;
  category: DishCategory;
  flags?: Flag[];
  creationDate?: Date;
  editDate?: Date;
}

export function mapDishDto(dto: DishDto): Dish {
  return {
    ...dto,
    nutritionValue: {
      calories: dto.calories,
      proteins: dto.proteins,
      fats: dto.fats,
      carbs: dto.carbs,
    },
  };
}
