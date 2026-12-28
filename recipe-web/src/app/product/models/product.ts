import { Readiness } from './readiness';
import { ProductCategory } from './product-category';
import { Food } from '../../core/models/food';

export interface Product extends Food {
  ingredients?: string | null;
  category: ProductCategory;
  readiness: Readiness;
}

export type ProductDraft = Omit<Product, 'id' | 'creationDate' | 'editDate'>;
