import { delay, Observable, of } from 'rxjs';
import { ProductFilter, ProductSort } from '../../../product/models/product-filters';
import { Product, ProductDraft } from '../../../product/models/product';
import { inject } from '@angular/core';
import { MockStorageService } from './mock-storage.service';

const PRODUCT_SORT_COMPARATORS: Record<ProductSort, (a: Product, b: Product) => number> = {
  nameAsc: (a, b) => a.name.localeCompare(b.name),
  nameDesc: (a, b) => b.name.localeCompare(a.name),

  caloriesAsc: (a, b) => a.nutritionValue.calories - b.nutritionValue.calories,
  caloriesDesc: (a, b) => b.nutritionValue.calories - a.nutritionValue.calories,

  proteinsAsc: (a, b) => a.nutritionValue.proteins - b.nutritionValue.proteins,
  proteinsDesc: (a, b) => b.nutritionValue.proteins - a.nutritionValue.proteins,

  fatsAsc: (a, b) => a.nutritionValue.fats - b.nutritionValue.fats,
  fatsDesc: (a, b) => b.nutritionValue.fats - a.nutritionValue.fats,

  carbsAsc: (a, b) => a.nutritionValue.carbs - b.nutritionValue.carbs,
  carbsDesc: (a, b) => b.nutritionValue.carbs - a.nutritionValue.carbs,
};

export class ProductDbService {
  private readonly products_key = 'app-products';
  private storageService = inject(MockStorageService);

  constructor() {
    this.seedDb();
  }

  createProduct(draft: ProductDraft): Observable<Product> {
    const products = this.storageService.readFromStorage<Product[]>(this.products_key);
    const newProduct: Product = {
      ...draft,
      id: crypto.randomUUID(),
      creationDate: new Date(),
    };

    products.push(newProduct);
    this.storageService.saveToStorage(this.products_key, products);
    return of(newProduct).pipe(delay(500));
  }
  getAllProducts(): Observable<Product[]> {
    return of(this.storageService.readFromStorage<Product[]>(this.products_key)).pipe(delay(500));
  }
  getFilteredProducts(filters: ProductFilter): Observable<Product[]> {
    const allProducts = this.storageService.readFromStorage<Product[]>(this.products_key);

    const filteredProducts = allProducts.filter((product) =>
      this.matchesProductFilters(product, filters),
    );

    if (filters.sort) {
      const comparator = PRODUCT_SORT_COMPARATORS[filters.sort];

      if (comparator) {
        filteredProducts.sort(comparator);
      }
    }

    return of(filteredProducts).pipe(delay(500));
  }
  getProduct(id: string): Observable<Product | undefined> {
    const product = this.storageService
      .readFromStorage<Product[]>(this.products_key)
      .find((p) => p.id === id);
    return of(product).pipe(delay(200));
  }
  editProduct(id: string, draft: ProductDraft): Observable<Product | undefined> {
    const allProducts = this.storageService.readFromStorage<Product[]>(this.products_key);
    const index = allProducts.findIndex((p) => p.id === id);

    if (index === -1) return of(undefined).pipe(delay(200));
    const productToEdit = allProducts[index];

    const editedProduct: Product = {
      ...draft,
      id: id,
      creationDate: productToEdit.creationDate,
      editDate: new Date(),
    };

    const updatedProducts = [
      ...allProducts.slice(0, index),
      editedProduct,
      ...allProducts.slice(index + 1),
    ];

    this.storageService.saveToStorage(this.products_key, updatedProducts);
    return of(editedProduct).pipe(delay(200));
  }
  deleteProduct(id: string): Observable<void> {
    const allProducts = this.storageService.readFromStorage<Product[]>(this.products_key);
    const updatedProducts = allProducts.filter((p) => p.id !== id);

    this.storageService.saveToStorage(this.products_key, updatedProducts);
    return of(undefined);
  }

  private matchesProductFilters(product: Product, filters: ProductFilter): boolean {
    return (
      this.matchesSearch(product, filters.search) &&
      this.matchesCategory(product, filters.categories) &&
      this.matchesReadiness(product, filters.readiness) &&
      this.matchesFlags(product, filters.flags)
    );
  }
  private matchesSearch(product: Product, search?: string): boolean {
    if (!search) return true;

    const query = search.toLowerCase();
    return (
      product.name.toLowerCase().includes(query) ||
      Boolean(product.ingredients?.toLowerCase().includes(query))
    );
  }
  private matchesCategory(product: Product, categories?: ProductFilter['categories']): boolean {
    return !categories?.length || categories.includes(product.category);
  }
  private matchesReadiness(product: Product, readiness?: ProductFilter['readiness']): boolean {
    return !readiness?.length || readiness.includes(product.readiness);
  }
  private matchesFlags(product: Product, flags?: ProductFilter['flags']): boolean {
    return !flags?.length || flags.every((flag) => product.flags?.includes(flag));
  }

  private seedDb() {
    if (!localStorage.getItem(this.products_key)) {
      const products: Product[] = [
        {
          id: crypto.randomUUID(),
          name: 'Картошка',
          photos: [],
          nutritionValue: {
            calories: 300,
            proteins: 6,
            fats: 4,
            carbs: 60,
          },
          ingredients: '',
          category: 'Овощи',
          readiness: 'Требует приготовления',
          flags: [],
          creationDate: new Date(),
        },
        {
          id: crypto.randomUUID(),
          name: 'Мясо',
          photos: [],
          nutritionValue: {
            calories: 500,
            proteins: 30,
            fats: 20,
            carbs: 6,
          },
          ingredients: '',
          category: 'Мясной',
          readiness: 'Требует приготовления',
          flags: [],
          creationDate: new Date(),
        },
      ];
      this.storageService.saveToStorage(this.products_key, products);
    }
  }
}
