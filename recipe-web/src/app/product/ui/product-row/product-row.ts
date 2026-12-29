import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Product } from '../../models/product';
import { LucideAngularModule } from 'lucide-angular';
import { Router } from '@angular/router';
import { Photo } from '../../../core/models/photo';

@Component({
  selector: 'app-product-row',
  imports: [LucideAngularModule],
  templateUrl: './product-row.html',
  styleUrl: './product-row.css',
})
export class ProductRow {
  productInfo = input.required<Product>();
  currentImage = signal(0);
  isEditing = output<string>();
  isDeleting = output<string>();

  private readonly SERVER_URL = 'http://localhost:8080';
  private router = inject(Router);

  private previewUrls = new Map<Photo, string>();

  displayPhotos = computed(() => {
    const photos = this.productInfo()?.photos || [];

    return photos.map((photo) => {
      if (photo.isExisting) {
        const url = photo.url;

        if (url.startsWith('http') || url.startsWith('blob:') || url.startsWith('data:')) {
          return url;
        }

        return `${this.SERVER_URL}${url}`;
      }

      let preview = this.previewUrls.get(photo);

      if (!preview) {
        preview = URL.createObjectURL(photo.file);
        this.previewUrls.set(photo, preview);
      }

      return preview;
    });
  });

  nextImage(event: Event) {
    event.stopPropagation();
    const photos = this.productInfo().photos;
    if (photos && photos.length > 0) {
      this.currentImage.update((idx) => (idx + 1) % photos.length);
    }
  }
  prevImage(event: Event) {
    event.stopPropagation();
    const photos = this.productInfo().photos;
    if (photos && photos.length > 0) {
      this.currentImage.update((idx) => (idx - 1 + photos.length) % photos.length);
    }
  }
  handleEdit(event: Event, id: string) {
    event.stopPropagation();
    this.isEditing.emit(id);
  }
  handleDelete(event: Event, id: string) {
    event.stopPropagation();
    this.isDeleting.emit(id);
  }
  handleNavigate() {
    this.router.navigate(['/product', this.productInfo().id]);
  }

  ngOnDestroy() {
    for (const url of this.previewUrls.values()) {
      URL.revokeObjectURL(url);
    }

    this.previewUrls.clear();
  }
}
