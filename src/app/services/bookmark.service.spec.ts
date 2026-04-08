import { TestBed } from '@angular/core/testing';
import { BookmarkService } from './bookmark.service';

describe('BookmarkService', () => {
  let service: BookmarkService;
  let store: Record<string, string>;

  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => { store[k] = v; },
      removeItem: (k: string) => { delete store[k]; },
      clear: () => { for (const k of Object.keys(store)) delete store[k]; },
    });
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookmarkService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts with no bookmarks when storage is empty', () => {
    expect(service.bookmarks()).toEqual([]);
  });

  it('add adds a bookmark and persists it', () => {
    service.add('https://example.com', 'Example');
    const bookmarks = service.bookmarks();
    expect(bookmarks.length).toBe(1);
    expect(bookmarks[0].url).toBe('https://example.com');
    expect(bookmarks[0].label).toBe('Example');
    expect(JSON.parse(localStorage.getItem('my_bookmarks')!).length).toBe(1);
  });

  it('add prepends new bookmarks', () => {
    service.add('https://first.com', 'First');
    service.add('https://second.com', 'Second');
    expect(service.bookmarks()[0].url).toBe('https://second.com');
  });

  it('isDuplicate returns false when URL is not bookmarked', () => {
    expect(service.isDuplicate('https://example.com')).toBe(false);
  });

  it('isDuplicate returns true when URL is already bookmarked', () => {
    service.add('https://example.com', 'Example');
    expect(service.isDuplicate('https://example.com')).toBe(true);
  });

  it('isDuplicate is case-sensitive', () => {
    service.add('https://example.com', 'Example');
    expect(service.isDuplicate('https://EXAMPLE.COM')).toBe(false);
  });

  it('loads existing bookmarks from localStorage on init', () => {
    const stored = [{ id: '1', url: 'https://stored.com', label: 'Stored', createdAt: 0 }];
    localStorage.setItem('my_bookmarks', JSON.stringify(stored));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const freshService = TestBed.inject(BookmarkService);
    expect(freshService.bookmarks().length).toBe(1);
    expect(freshService.bookmarks()[0].url).toBe('https://stored.com');
  });
});
