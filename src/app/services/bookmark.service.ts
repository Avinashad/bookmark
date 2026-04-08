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

  // Checks if a bookmark with the given URL already exists.
  isDuplicate(url: string): boolean {
    return this._bookmarks().some(
      b => b.url === url
    );
  }

  createBookmark(url: string, label: string): void {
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

  private saveToStorage(bookmarks: Bookmark[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  }
}
