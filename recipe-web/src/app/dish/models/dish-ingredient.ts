import { NutritionValue } from '../../core/models/nutrition-value';
import { WeightInGrams } from '../../core/models/weight-in-grams';
import { Product } from '../../product/models/product';

export class DishIngredient {
  constructor(
    public product: Product,
    public amount: WeightInGrams,
  ) {}

  calculateNutrition(): NutritionValue {
    const ratio = Math.max(0, Number(this.amount.value) || 0) / 100;

    return {
      calories: (Number(this.product.nutritionValue.calories) || 0) * ratio,
      proteins: (Number(this.product.nutritionValue.proteins) || 0) * ratio,
      fats: (Number(this.product.nutritionValue.fats) || 0) * ratio,
      carbs: (Number(this.product.nutritionValue.carbs) || 0) * ratio,
    };
  }
}
