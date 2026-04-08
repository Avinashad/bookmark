import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BookmarkForm } from './bookmark-form';
import { BookmarkService } from '../../services/bookmark.service';
import { routes } from '../../app.routes';

describe('BookmarkForm', () => {
  let component: BookmarkForm;
  let fixture: ComponentFixture<BookmarkForm>;
  let service: BookmarkService;
  let router: Router;

  beforeEach(async () => {
    const store: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => { store[k] = v; },
      removeItem: (k: string) => { delete store[k]; },
      clear: () => { for (const k of Object.keys(store)) delete store[k]; },
    });
    await TestBed.configureTestingModule({
      imports: [BookmarkForm],
      providers: [provideRouter(routes)],
    }).compileComponents();

    fixture = TestBed.createComponent(BookmarkForm);
    component = fixture.componentInstance;
    service = TestBed.inject(BookmarkService);
    router = TestBed.inject(Router);
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('form is invalid when URL is empty', () => {
    component.form.setValue({ url: '', label: '' });
    expect(component.form.invalid).toBe(true);
  });

  it('form is invalid when URL format is wrong', () => {
    component.form.setValue({ url: 'not-a-url', label: '' });
    expect(component.urlControl.hasError('invalidUrl')).toBe(true);
  });

  it('form is valid with a correctly formatted URL', () => {
    component.form.setValue({ url: 'https://example.com', label: '' });
    expect(component.urlControl.hasError('invalidUrl')).toBe(false);
    expect(component.urlControl.hasError('required')).toBe(false);
  });

  it('label error shown when over 50 characters', () => {
    component.form.setValue({ url: '', label: 'a'.repeat(51) });
    expect(component.labelControl.hasError('maxlength')).toBe(true);
  });

  it('onSubmit does nothing when form is invalid', () => {
    vi.spyOn(service, 'add');
    component.form.setValue({ url: '', label: '' });
    component.onSubmit();
    expect(service.add).not.toHaveBeenCalled();
  });

  it('onSubmit calls add and navigates to /results when form is valid', () => {
    vi.spyOn(service, 'add');
    vi.spyOn(router, 'navigate');
    component.form.setValue({ url: 'https://example.com', label: 'Example' });
    component.onSubmit();
    expect(service.add).toHaveBeenCalledWith('https://example.com', 'Example');
    expect(router.navigate).toHaveBeenCalledWith(['/results'], { state: { url: 'https://example.com' } });
  });

  it('sets urlDuplicate error after debounce when URL is already bookmarked', async () => {
    vi.useFakeTimers();
    service.add('https://example.com', 'Existing');
    component.urlControl.setValue('https://example.com');
    vi.advanceTimersByTime(500);
    await fixture.whenStable();
    vi.useRealTimers();
    expect(component.urlControl.hasError('urlDuplicate')).toBe(true);
  });

  it('clears urlUnreachable signal when URL changes', async () => {
    vi.useFakeTimers();
    component.urlUnreachable.set(true);
    component.urlControl.setValue('https://new-url.com');
    vi.advanceTimersByTime(500);
    await fixture.whenStable();
    vi.useRealTimers();
    expect(component.urlUnreachable()).toBe(false);
  });
});
