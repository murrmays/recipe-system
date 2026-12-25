import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

const ERROR_PRIORITY = [
  'required',
  'min',
  'minlength',
  'maxlength',
  'max',
  'nutritionOverload',
] as const;

const ERROR_MESSAGES: Record<string, (error: unknown) => string> = {
  required: () => 'Это поле обязательно',
  min: () => 'Слишком маленькое значение',
  minlength: (error) => {
    const { requiredLength, actualLength } = error as {
      requiredLength: number;
      actualLength: number;
    };

    return `Минимум символов: ${requiredLength} (введено: ${actualLength})`;
  },
  maxlength: (error) => {
    const { requiredLength, actualLength } = error as {
      requiredLength: number;
      actualLength: number;
    };

    return `Максимум символов: ${requiredLength} (введено: ${actualLength})`;
  },
  max: () => 'Слишком большое значение',
  nutritionOverload: () => 'Сумма белков, жиров и углеводов не может быть больше 100',
};

@Component({
  selector: 'app-form-error',
  imports: [],
  templateUrl: './form-error.html',
  styleUrl: './form-error.css',
})
export class FormError {
  control = input<AbstractControl | null>();

  get errorText(): string | null {
    const ctrl = this.control();

    if (!ctrl || !(ctrl.invalid && (ctrl.touched || ctrl.dirty))) {
      return null;
    }

    return this.getFirstErrorMessage(ctrl);
  }

  private getFirstErrorMessage(ctrl: AbstractControl): string | null {
    const errorKey = ERROR_PRIORITY.find((key) => ctrl.hasError(key));

    if (!errorKey) return null;

    const errorMessage = ERROR_MESSAGES[errorKey];

    return errorMessage(ctrl.getError(errorKey));
  }
}
