import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DishDraft } from '../../models/dish';
import { DishCategory, DishCategoryList, MACRO_MAP } from '../../models/dish-category';
import { Flag, FlagsList } from '../../../core/models/flags';
import { LucideAngularModule } from 'lucide-angular';
import { Product } from '../../../product/models/product';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DishService } from '../../data/dish-service/dish-service';
import { FormError } from '../../../core/ui/form-error/form-error';
import { combineLatest, debounceTime, startWith } from 'rxjs';
import { DishIngredient } from '../../models/dish-ingredient';
import { PhotoUploadComponent } from '../../../core/ui/photo-upload-component/photo-upload-component';
import { Photo } from '../../../core/models/photo';

@Component({
  selector: 'app-dish-creation-form',
  imports: [ReactiveFormsModule, LucideAngularModule, FormError, PhotoUploadComponent],
  templateUrl: './dish-creation-form.html',
  styleUrl: './dish-creation-form.css',
})
export class DishCreationForm {
  private formBuilder = inject(FormBuilder);
  private service = inject(DishService);

  initialData = input<DishDraft | null>(null);
  isSubmitting = input<boolean>(false);
  close = output<void>();
  formSubmit = output<DishDraft>();

  productOptions = input<Product[]>([]);
  categoryOptions = DishCategoryList;
  flagOptions = FlagsList;
  macroMap = MACRO_MAP;
  photoPreviews: Photo[] = [];

  form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    photos: [[] as Photo[], [Validators.min(0), Validators.maxLength(5)]],
    nutritionValue: this.formBuilder.nonNullable.group({
      calories: [0, [Validators.required, Validators.min(0)]],
      proteins: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      fats: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      carbs: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    }),
    ingredients: this.formBuilder.array<FormGroup>([]),
    category: ['Первое' as DishCategory, Validators.required],
    portionSize: [100, [Validators.required, Validators.min(1)]],
    flags: [[] as Flag[]],
  });

  constructor() {
    this.calculateNutrition();
    this.listenToNameMacro();
    effect(() => {
      const data = this.initialData();
      if (data) {
        this.form.patchValue({
          ...data,
          portionSize: data.portionSize.value,
        });
        this.ingredientsArray.clear();

        if (data.ingredients && data.ingredients.length > 0) {
          data.ingredients.forEach((ing) => {
            const group = this.formBuilder.group({
              product: [ing.product, Validators.required],
              amount: [ing.amount, [Validators.required, Validators.min(1)]],
            });
            this.ingredientsArray.push(group);
          });
        }
      } else {
        this.form.reset();
        this.ingredientsArray.clear();
        this.addIngredient();
      }
    });
  }

  onSubmit() {
    if (this.form.valid) {
      const data = this.form.getRawValue();
      const formattedData = {
        ...data,
        portionSize: {
          value: data.portionSize,
        },
        ingredients: data.ingredients as DishIngredient[],
      };
      this.formSubmit.emit(formattedData as DishDraft);
    } else {
      this.form.markAllAsTouched();
    }
  }
  onClose() {
    this.close.emit();
  }

  toggleFlag(flag: Flag) {
    const currentFlags = this.form.controls.flags.value;
    const index = currentFlags.indexOf(flag);

    if (index === -1) {
      this.form.controls.flags.setValue([...currentFlags, flag]);
    } else {
      this.form.controls.flags.setValue(currentFlags.filter((f) => f !== flag));
    }
  }
  compareProducts(p1: Product, p2: Product): boolean {
    return p1 && p2 ? p1.id === p2.id : p1 === p2;
  }
  calculateNutrition() {
    combineLatest([
      this.form.controls.ingredients.valueChanges.pipe(
        startWith(this.form.controls.ingredients.value),
      ),
    ])
      .pipe(takeUntilDestroyed(), debounceTime(300))
      .subscribe(([ingredients]) => {
        const total = this.service.countNutritionValue(ingredients);

        this.form.patchValue(
          {
            nutritionValue: {
              calories: total.calories,
              proteins: total.proteins,
              fats: total.fats,
              carbs: total.carbs,
            },
          },
          { emitEvent: false },
        );
      });
  }

  get ingredientsArray() {
    return this.form.controls.ingredients;
  }
  addIngredient() {
    const ingredientGroup = this.formBuilder.group({
      product: [null as Product | null, Validators.required],
      amount: [100, [Validators.required, Validators.min(1)]],
    });

    this.ingredientsArray.push(ingredientGroup);
  }
  removeIngredient(index: number) {
    this.ingredientsArray.removeAt(index);
  }

  listenToNameMacro() {
    this.form.controls.name.valueChanges
      .pipe(takeUntilDestroyed(), debounceTime(400))
      .subscribe((rawName) => {
        if (!rawName) return;

        let firstCategory: any = null;
        let earliestIndex = Number.MAX_VALUE;
        const lowerRawName = rawName.toLowerCase();

        for (const [macro, category] of Object.entries(MACRO_MAP)) {
          const index = lowerRawName.indexOf(macro);
          if (index !== -1 && index < earliestIndex) {
            earliestIndex = index;
            firstCategory = category;
          }
        }
        if (firstCategory) {
          this.form.patchValue({ category: firstCategory }, { emitEvent: false });
        }
      });
  }
}
