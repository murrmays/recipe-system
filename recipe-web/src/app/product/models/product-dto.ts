import { Readiness } from './readiness';
import { ProductCategory } from './product-category';
import { Flag } from '../../core/models/flags';
import { Product } from './product';
import { Photo } from '../../core/models/photo';

export interface ProductDto {
  id: string;
  name: string;
  photos?: Photo[];
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  ingredients?: string | null;
  category: ProductCategory;
  readiness: Readiness;
  flags?: Flag[];
  creationDate?: Date;
  editDate?: Date;
}

export function mapProductDto(dto: ProductDto): Product {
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
