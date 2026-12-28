import { Observable } from 'rxjs';

export abstract class BaseFoodService<T, TFilter, TDraft> {
  abstract create(draft: TDraft): Observable<T>;

  abstract getAll(filter: TFilter): Observable<T[]>;

  abstract getById(id: string): Observable<T | undefined>;

  abstract update(id: string, draft: TDraft): Observable<T | undefined>;

  abstract delete(id: string): Observable<void>;

  protected buildCreateFormData(
    dto: Record<string, unknown>,
    photos?: unknown[],
  ): FormData {
    const formData = new FormData();

    const jsonBlob = new Blob([JSON.stringify(dto)], {
      type: 'application/json',
    });

    formData.append('dto', jsonBlob);

    if (photos && photos.length > 0) {
      photos.forEach((photo: any) => {
        const fileToUpload = photo.file ? photo.file : photo;
        formData.append('files', fileToUpload);
      });
    }

    return formData;
  }

  protected buildUpdateFormData(
    dto: Record<string, unknown>,
    photos?: unknown[],
  ): FormData {
    const formData = new FormData();

    const existingPhotoPaths = photos?.filter(
      (p: any) => typeof p === 'string',
    );
    const newPhotoFiles = photos?.filter(
      (p: any) => typeof p !== 'string',
    );

    const updateDto = {
      ...dto,
      photos: existingPhotoPaths,
    };

    const jsonBlob = new Blob([JSON.stringify(updateDto)], {
      type: 'application/json',
    });

    formData.append('dto', jsonBlob);

    newPhotoFiles?.forEach((photo: any) => {
      const fileToUpload = photo.file ? photo.file : photo;
      formData.append('files', fileToUpload);
    });

    return formData;
  }
}
