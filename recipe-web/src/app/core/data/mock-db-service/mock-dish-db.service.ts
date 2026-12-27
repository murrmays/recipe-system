import { delay, Observable, of } from 'rxjs';
import { DishFilter } from '../../../dish/models/dish-filter';
import { Dish, DishDraft } from '../../../dish/models/dish';
import { DishCategory } from '../../../dish/models/dish-category';
import { Flag } from '../../models/flags';
import { DishIngredient } from '../../../dish/models/dish-ingredient';
import { inject } from '@angular/core';
import { MockStorageService } from './mock-storage.service';

export class DishDbService {
  private readonly dishes_key = 'app-dishes';
  private storageService = inject(MockStorageService);

  createDish(draft: DishDraft): Observable<Dish> {
    const dishes = this.storageService.readFromStorage<Dish[]>(this.dishes_key);

    const { category: calculatedCategory, cleanName } = this.checkCategory(draft.name);
    const flags = this.checkFlags(draft.ingredients);
    const category = draft.category || calculatedCategory;

    const newDish: Dish = {
      ...draft,
      id: crypto.randomUUID(),
      name: cleanName,
      category: category,
      flags: flags,
      creationDate: new Date(),
    };

    dishes.push(newDish);
    this.storageService.saveToStorage(this.dishes_key, dishes);
    return of(newDish).pipe(delay(200));
  }
  getFilteredDishes(filters: DishFilter): Observable<Dish[]> {
    const allDishes = this.storageService.readFromStorage<Dish[]>(this.dishes_key);

    const filteredDishes = allDishes.filter((d) => {
      const matchesSearch =
        !filters.search || d.name.toLowerCase().includes(filters.search.toLowerCase());
      const matchesCategory =
        !filters.categories?.length || filters.categories.includes(d.category);
      const matchesFlags =
        !filters.flags?.length || filters.flags.every((f) => d.flags?.includes(f));

      return matchesSearch && matchesCategory && matchesFlags;
    });

    return of(filteredDishes).pipe(delay(500));
  }
  getDish(id: string): Observable<Dish | undefined> {
    const dish = this.storageService
      .readFromStorage<Dish[]>(this.dishes_key)
      .find((d) => d.id === id);
    return of(dish).pipe(delay(200));
  }
  editDish(id: string, draft: DishDraft): Observable<Dish | undefined> {
    const allDishes = this.storageService.readFromStorage<Dish[]>(this.dishes_key);
    const index = allDishes.findIndex((d) => d.id === id);
    const { category: calculatedCategory, cleanName } = this.checkCategory(draft.name);
    const flags = this.checkFlags(draft.ingredients);
    const category = draft.category || calculatedCategory;

    if (index === -1) return of(undefined).pipe(delay(200));
    const dishToEdit = allDishes[index];

    const editedDish: Dish = {
      ...draft,
      id: dishToEdit.id,
      name: cleanName,
      category: category,
      flags: flags,
      creationDate: dishToEdit.creationDate,
      editDate: new Date(),
    };

    const updatedDishes = [...allDishes.slice(0, index), editedDish, ...allDishes.slice(index + 1)];

    this.storageService.saveToStorage(this.dishes_key, updatedDishes);
    return of(editedDish).pipe(delay(200));
  }
  deleteDish(id: string): Observable<void> {
    const allDishes = this.storageService.readFromStorage<Dish[]>(this.dishes_key);
    const updatedDishes = allDishes.filter((d) => d.id !== id);

    this.storageService.saveToStorage(this.dishes_key, updatedDishes);
    return of(undefined);
  }
  getDishesContainingProduct(id: string): Observable<Dish[]> {
    const dishes = this.storageService
      .readFromStorage<Dish[]>(this.dishes_key)
      .filter((d) => d.ingredients.some((i) => i.product.id === id));

    return of(dishes).pipe(delay(500));
  }

  private checkCategory(name: string): { category: DishCategory | null; cleanName: string } {
    const macroMap: Record<string, DishCategory> = {
      '!десерт': 'Десерт',
      '!первое': 'Первое',
      '!второе': 'Второе',
      '!напиток': 'Напиток',
      '!салат': 'Салат',
      '!суп': 'Суп',
      '!перекус': 'Перекус',
    };

    const macroRegex = new RegExp(Object.keys(macroMap).join('|'), 'g');
    const matches = name.match(macroRegex);

    if (matches && matches.length > 0) {
      const firstMacro = matches[0];
      const category = macroMap[firstMacro];

      const cleanName = name.replace(macroRegex, '').replace(/\s+/g, ' ').trim();

      return { category, cleanName };
    }

    return { category: null, cleanName: name };
  }
  private checkFlags(ingredients: DishIngredient[]): Flag[] {
    const checkFlag = (flagName: Flag): boolean => {
      return ingredients.every((i) => i.product.flags?.includes(flagName));
    };

    const result: Flag[] = [];
    if (checkFlag('Веган')) result.push('Веган');
    if (checkFlag('Без глютена')) result.push('Без глютена');
    if (checkFlag('Без сахара')) result.push('Без сахара');

    return result;
  }
}
