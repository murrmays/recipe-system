import { Component, inject } from '@angular/core';
import { Dish, DishDraft } from '../../models/dish';
import { Observable } from 'rxjs';
import { NutritionValue } from '../../../core/models/nutrition-value';
import { DishFilter } from '../../models/dish-filter';
import { ApiService } from '../../../core/data/api-service/api-service';
import { DishIngredient } from '../../models/dish-ingredient';
import { DishDbService } from '../../../core/data/mock-db-service/mock-dish-db.service';
import { BaseFoodService } from '../../../core/data/base-food-service.ts/base-food-service';

@Component({
  selector: 'app-dish-service',
  imports: [],
  templateUrl: './dish-service.html',
  styleUrl: './dish-service.css',
})
export class DishService extends BaseFoodService<Dish, DishFilter, DishDraft> {
  // private db = inject(DishDbService);
  private db = inject(ApiService);

  create(draft: DishDraft): Observable<Dish> {
    const dishDto = {
      name: draft.name,
      calories: draft.nutritionValue.calories,
      proteins: draft.nutritionValue.proteins,
      fats: draft.nutritionValue.fats,
      carbs: draft.nutritionValue.carbs,
      category: draft.category,
      portionSize: draft.portionSize,
      ingredients: draft.ingredients.map((ing) => ({
        productId: ing.product.id,
        amount: ing.amount,
      })),
      flags: draft.flags,
    };

    const formData = this.buildCreateFormData(dishDto, draft.photos);
    return this.db.createDish(formData);
  }
  getAll(filter: DishFilter): Observable<Dish[]> {
    return this.db.getFilteredDishes(filter);
  }
  getById(id: string): Observable<Dish | undefined> {
    return this.db.getDish(id);
  }
  update(id: string, draft: DishDraft): Observable<Dish | undefined> {
    const dishDto = {
      name: draft.name,
      nutritionValue: draft.nutritionValue,
      category: draft.category,
      portionSize: draft.portionSize,
      ingredients: draft.ingredients.map((ing) => ({
        productId: ing.product.id,
        amount: ing.amount,
      })),
      flags: draft.flags,
    };

    const formData = this.buildUpdateFormData(dishDto, draft.photos);
    return this.db.editDish(id, formData);
  }
  delete(id: string): Observable<void> {
    return this.db.deleteDish(id);
  }

  countNutritionValue(ingredients: DishIngredient[]): NutritionValue {
    let totalWeight = 0;

    const totals = (ingredients || []).reduce<NutritionValue>(
      (acc, ingredient) => {
        if (!ingredient.product) return acc;

        const nutrition = ingredient.calculateNutrition();

        totalWeight += Math.max(0, Number(ingredient.amount) || 0);

        return {
          calories: acc.calories + nutrition.calories,
          proteins: acc.proteins + nutrition.proteins,
          fats: acc.fats + nutrition.fats,
          carbs: acc.carbs + nutrition.carbs,
        };
      },
      {
        calories: 0,
        proteins: 0,
        fats: 0,
        carbs: 0,
      },
    );

    if (totalWeight === 0) {
      return { calories: 0, proteins: 0, fats: 0, carbs: 0 };
    }

    const round = (value: number) => Number(value.toFixed(1));

    return {
      calories: round(totals.calories),
      proteins: round(totals.proteins),
      fats: round(totals.fats),
      carbs: round(totals.carbs),
    };
  }
}
