export class Photo {
  private constructor(
    public readonly type: 'existing' | 'new',
    private readonly urlValue?: string,
    private readonly fileValue?: File,
  ) {}

  static existing(url: string): Photo {
    return new Photo('existing', url);
  }

  static newFile(file: File): Photo {
    return new Photo('new', undefined, file);
  }

  get isExisting(): boolean {
    return this.type === 'existing';
  }

  get isNew(): boolean {
    return this.type === 'new';
  }

  get url(): string {
    if (!this.isExisting || !this.urlValue) {
      throw new Error('Фото не является ссылкой');
    }

    return this.urlValue;
  }

  get file(): File {
    if (!this.isNew || !this.fileValue) {
      throw new Error('Фото не является файлом');
    }

    return this.fileValue;
  }
}
