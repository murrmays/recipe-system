import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ProductFilter } from '../../../product/models/product-filters';
import { map, Observable } from 'rxjs';
import { Product } from '../../../product/models/product';
import { DishFilter } from '../../../dish/models/dish-filter';
import { Dish } from '../../../dish/models/dish';
import { mapProductDto, ProductDto } from '../../../product/models/product-dto';
import { DishDto, mapDishDto } from '../../../dish/models/dish-dto';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);
  private readonly BASE_URL = 'http://localhost:8080/api';

  getFilteredProducts(filter: ProductFilter): Observable<Product[]> {
    let params = new HttpParams();

    Object.entries(filter).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          value.forEach((item) => (params = params.append(key, item)));
        } else {
          params = params.set(key, value.toString());
        }
      }
    });

    return this.http
      .get<ProductDto[]>(`${this.BASE_URL}/products`, { params })
      .pipe(map((products) => products.map(mapProductDto)));
  }
  getProduct(id: string): Observable<Product> {
    return this.http
      .get<ProductDto>(`${this.BASE_URL}/products/${id}`)
      .pipe(map((dto) => mapProductDto(dto)));
  }
  createProduct(draft: FormData): Observable<Product> {
    return this.http
      .post<ProductDto>(`${this.BASE_URL}/products`, draft)
      .pipe(map((dto) => mapProductDto(dto)));
  }
  editProduct(id: string, draft: FormData): Observable<Product> {
    return this.http
      .put<ProductDto>(`${this.BASE_URL}/products/${id}`, draft)
      .pipe(map((dto) => mapProductDto(dto)));
  }
  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.BASE_URL}/products/${id}`);
  }

  getFilteredDishes(filter: DishFilter): Observable<Dish[]> {
    let params = new HttpParams();

    Object.entries(filter).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          value.forEach((item) => (params = params.append(key, item)));
        } else {
          params = params.set(key, value.toString());
        }
      }
    });

    return this.http
      .get<DishDto[]>(`${this.BASE_URL}/dishes`, { params })
      .pipe(map((dishes) => dishes.map(mapDishDto)));
  }
  getDishesContainingProduct(productId: string): Observable<Dish[]> {
    return this.http
      .get<DishDto[]>(`${this.BASE_URL}/dishes/${productId}`)
      .pipe(map((dishes) => dishes.map(mapDishDto)));
  }
  getDish(id: string): Observable<Dish> {
    return this.http
      .get<DishDto>(`${this.BASE_URL}/dishes/${id}`)
      .pipe(map((dto) => mapDishDto(dto)));
  }
  createDish(draft: FormData): Observable<Dish> {
    return this.http
      .post<DishDto>(`${this.BASE_URL}/dishes`, draft)
      .pipe(map((dto) => mapDishDto(dto)));
  }
  editDish(id: string, draft: FormData): Observable<Dish> {
    return this.http
      .put<DishDto>(`${this.BASE_URL}/dishes/${id}`, draft)
      .pipe(map((dto) => mapDishDto(dto)));
  }
  deleteDish(id: string): Observable<void> {
    return this.http.delete<void>(`${this.BASE_URL}/dishes/${id}`);
  }
}
