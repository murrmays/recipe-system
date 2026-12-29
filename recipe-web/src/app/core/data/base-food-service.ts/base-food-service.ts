import { Observable } from 'rxjs';
import { Photo } from '../../models/photo';

export abstract class BaseFoodService<T, TFilter, TDraft> {
  abstract create(draft: TDraft): Observable<T>;

  abstract getAll(filter: TFilter): Observable<T[]>;

  abstract getById(id: string): Observable<T | undefined>;

  abstract update(id: string, draft: TDraft): Observable<T | undefined>;

  abstract delete(id: string): Observable<void>;

  protected buildCreateFormData(dto: Record<string, unknown>, photos?: Photo[]): FormData {
    const formData = new FormData();

    formData.append(
      'dto',
      new Blob([JSON.stringify(dto)], {
        type: 'application/json',
      }),
    );

    photos
      ?.filter((photo) => photo.isNew)
      .forEach((photo) => {
        formData.append('files', photo.file);
      });

    return formData;
  }

  protected buildUpdateFormData(dto: Record<string, unknown>, photos?: Photo[]): FormData {
    const formData = new FormData();

    const existingPhotoPaths = photos
      ?.filter((photo) => photo.isExisting)
      .map((photo) => photo.url);

    const newPhotoFiles = photos?.filter((photo) => photo.isNew).map((photo) => photo.file);

    const updateDto = {
      ...dto,
      photos: existingPhotoPaths,
    };

    formData.append(
      'dto',
      new Blob([JSON.stringify(updateDto)], {
        type: 'application/json',
      }),
    );

    newPhotoFiles?.forEach((file) => {
      if (file) {
        formData.append('files', file);
      }
    });

    return formData;
  }
}
