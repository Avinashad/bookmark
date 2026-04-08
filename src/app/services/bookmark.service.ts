import { Injectable, signal } from '@angular/core';
import { Bookmark } from '../models/bookmark.model';

const STORAGE_KEY = 'my_bookmarks';

@Injectable({
  providedIn: 'root',
})
export class BookmarkService {

  private readonly _bookmarks = signal<Bookmark[]>(this.loadFromStorage());

  readonly bookmarks = this._bookmarks.asReadonly();

  private loadFromStorage(): Bookmark[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Bookmark[]) : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(bookmarks: Bookmark[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  }

  add(url: string, label: string): void {
    const newBookmark: Bookmark = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      url,
      label,
      createdAt: Date.now()
    };
    const updated = [newBookmark, ...this._bookmarks()];
    this._bookmarks.set(updated);
    this.saveToStorage(updated);
  }

  update(id: string, changes: Partial<Omit<Bookmark, 'id' | 'createdAt'>>): void {
    const updated = this._bookmarks().map(b =>
      b.id === id ? { ...b, ...changes } : b
    );
    this._bookmarks.set(updated);
    this.saveToStorage(updated);
  }

  delete(id: string): void {
    const updated = this._bookmarks().filter(b => b.id !== id);
    this._bookmarks.set(updated);
    this.saveToStorage(updated);
  }

  /** Pass excludeId in edit mode to allow the bookmark's own URL. */
  isDuplicate(url: string, excludeId?: string): boolean {
    return this._bookmarks().some(
      b => b.url === url && b.id !== excludeId
    );
  }
}
