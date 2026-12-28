import { Component, inject } from '@angular/core';
import { Product, ProductDraft } from '../../models/product';
import { Observable } from 'rxjs';
import { ProductFilter } from '../../models/product-filters';
import { ApiService } from '../../../core/data/api-service/api-service';
import { ProductDbService } from '../../../core/data/mock-db-service/mock-product-db.service';
import { BaseFoodService } from '../../../core/data/base-food-service.ts/base-food-service';

@Component({
  selector: 'app-product-service',
  imports: [],
  templateUrl: './product-service.html',
  styleUrl: './product-service.css',
})
export class ProductService extends BaseFoodService<Product, ProductFilter, ProductDraft> {
  // private db = inject(ProductDbService);
  private db = inject(ApiService);

  create(draft: ProductDraft): Observable<Product> {
    const productDto = {
      name: draft.name,
      calories: draft.nutritionValue.calories,
      proteins: draft.nutritionValue.proteins,
      fats: draft.nutritionValue.fats,
      carbs: draft.nutritionValue.carbs,
      category: draft.category,
      readiness: draft.readiness,
      ingredients: draft.ingredients,
      flags: draft.flags,
    };

    const formData = this.buildCreateFormData(productDto, draft.photos);
    return this.db.createProduct(formData);
  }
  getAll(filter: ProductFilter): Observable<Product[]> {
    return this.db.getFilteredProducts(filter);
  }
  getById(id: string): Observable<Product | undefined> {
    return this.db.getProduct(id);
  }
  update(id: string, draft: ProductDraft): Observable<Product | undefined> {
    const productDto = {
      name: draft.name,
      calories: draft.nutritionValue.calories,
      proteins: draft.nutritionValue.proteins,
      fats: draft.nutritionValue.fats,
      carbs: draft.nutritionValue.carbs,
      category: draft.category,
      readiness: draft.readiness,
      ingredients: draft.ingredients,
      flags: draft.flags,
    };

    const formData = this.buildUpdateFormData(productDto, draft.photos);
    return this.db.editProduct(id, formData);
  }
  delete(id: string): Observable<void> {
    return this.db.deleteProduct(id);
  }
}
