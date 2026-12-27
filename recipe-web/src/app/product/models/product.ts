import { Readiness } from './readiness';
import { ProductCategory } from './product-category';
import { Flag } from '../../core/models/flags';
import { NutritionValue } from '../../core/models/nutrition-value';

export interface Product {
  id: string;
  name: string;
  photos?: (File | string)[];
  nutritionValue: NutritionValue;
  ingredients?: string | null;
  category: ProductCategory;
  readiness: Readiness;
  flags?: Flag[];
  creationDate?: Date;
  editDate?: Date;
}

export type ProductDraft = Omit<Product, 'id' | 'creationDate' | 'editDate'>;
