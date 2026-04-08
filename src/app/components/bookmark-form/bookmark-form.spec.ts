import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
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
    localStorage.clear();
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
    vi.spyOn(service, 'createBookmark');
    component.form.setValue({ url: '', label: '' });
    component.onSubmit();
    expect(service.createBookmark).not.toHaveBeenCalled();
  });

  it('onSubmit calls createBookmark and navigates to /results when form is valid', fakeAsync(() => {
    vi.spyOn(service, 'createBookmark');
    vi.spyOn(router, 'navigate');
    component.form.setValue({ url: 'https://example.com', label: 'Example' });
    component.onSubmit();
    expect(service.createBookmark).toHaveBeenCalledWith('https://example.com', 'Example');
    expect(router.navigate).toHaveBeenCalledWith(['/results']);
  }));

  it('sets urlDuplicate error after debounce when URL is already bookmarked', fakeAsync(() => {
    service.createBookmark('https://example.com', 'Existing');
    component.urlControl.setValue('https://example.com');
    tick(500);
    expect(component.urlControl.hasError('urlDuplicate')).toBe(true);
  }));

  it('clears urlUnreachable signal when URL changes', fakeAsync(() => {
    component.urlUnreachable.set(true);
    component.urlControl.setValue('https://new-url.com');
    tick(500);
    expect(component.urlUnreachable()).toBe(false);
  }));
});
