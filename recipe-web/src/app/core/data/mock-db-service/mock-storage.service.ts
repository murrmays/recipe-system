import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MockStorageService {
  readFromStorage<T>(key: string): T {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : ([] as T);
  }
  saveToStorage(key: string, data: any) {
    localStorage.setItem(key, JSON.stringify(data));
  }
}
