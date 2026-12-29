import { Component, effect, input, OnDestroy, output } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Photo } from '../../models/photo';

// export type Photo = File | string;

@Component({
  selector: 'app-photo-upload-component',
  imports: [LucideAngularModule],
  templateUrl: './photo-upload-component.html',
  styleUrl: './photo-upload-component.css',
})
export class PhotoUploadComponent implements OnDestroy {
  photos = input<Photo[]>([]);
  photosChange = output<Photo[]>();

  label = input('Фотографии');
  maxPhotos = input(5);

  private previewUrls = new Map<Photo, string>();

  constructor() {
    effect(() => {
      const currentPhotos = new Set(this.photos().filter((photo) => photo.isNew));

      for (const [photo, url] of this.previewUrls) {
        if (!currentPhotos.has(photo)) {
          URL.revokeObjectURL(url);
          this.previewUrls.delete(photo);
        }
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files) return;

    this.addFiles(input.files);
    input.value = '';
  }

  addFiles(files: FileList): void {
    const currentPhotos = this.photos();
    const newPhotos = [...currentPhotos];

    for (const file of Array.from(files)) {
      if (newPhotos.length >= this.maxPhotos()) break;

      newPhotos.push(Photo.newFile(file));
    }

    this.photosChange.emit(newPhotos);
  }

  getPhotoPreview(photo: Photo): string {
    if (photo.isExisting) {
      const url = photo.url;

      if (url.startsWith('http') || url.startsWith('blob:') || url.startsWith('data:')) {
        return url;
      }

      return `http://localhost:8080${url}`;
    }

    let preview = this.previewUrls.get(photo);

    if (!preview) {
      preview = URL.createObjectURL(photo.file);
      this.previewUrls.set(photo, preview);
    }

    return preview;
  }
  removePhoto(index: number): void {
    const updatedPhotos = [...this.photos()];

    updatedPhotos.splice(index, 1);

    this.photosChange.emit(updatedPhotos);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    if (event.dataTransfer?.files) {
      this.addFiles(event.dataTransfer.files);
    }
  }

  ngOnDestroy(): void {
    for (const url of this.previewUrls.values()) {
      URL.revokeObjectURL(url);
    }

    this.previewUrls.clear();
  }
}
