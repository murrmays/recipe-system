import { Component, effect, input, OnDestroy, output } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';

export type Photo = File | string;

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

  private previewUrls = new Map<File, string>();

  constructor() {
    effect(() => {
      const currentFiles = new Set(
        this.photos().filter((photo): photo is File => photo instanceof File),
      );

      for (const [file, url] of this.previewUrls) {
        if (!currentFiles.has(file)) {
          URL.revokeObjectURL(url);
          this.previewUrls.delete(file);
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

      newPhotos.push(file);
    }

    this.photosChange.emit(newPhotos);
  }

  getPhotoPreview(photo: Photo): string {
    if (typeof photo === 'string') {
      if (photo.startsWith('http') || photo.startsWith('blob:') || photo.startsWith('data:')) {
        return photo;
      }

      return `http://localhost:8080${photo}`;
    }

    let preview = this.previewUrls.get(photo);

    if (!preview) {
      preview = URL.createObjectURL(photo);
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
