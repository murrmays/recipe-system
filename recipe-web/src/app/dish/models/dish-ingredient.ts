import { NutritionValue } from '../../core/models/nutrition-value';
import { Product } from '../../product/models/product';

export class DishIngredient {
  constructor(
    public product: Product,
    public amount: number,
  ) {}

  calculateNutrition(): NutritionValue {
    const ratio = Math.max(0, Number(this.amount) || 0) / 100;

    return {
      calories: (Number(this.product.calories) || 0) * ratio,
      proteins: (Number(this.product.proteins) || 0) * ratio,
      fats: (Number(this.product.fats) || 0) * ratio,
      carbs: (Number(this.product.carbs) || 0) * ratio,
    };
  }
}
