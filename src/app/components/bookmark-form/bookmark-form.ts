import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BookmarkService } from '../../services/bookmark.service';
import { debounceTime } from 'rxjs/internal/operators/debounceTime';
import { tap } from 'rxjs/internal/operators/tap';
import { switchMap } from 'rxjs/internal/operators/switchMap';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { distinctUntilChanged } from 'rxjs/internal/operators/distinctUntilChanged';
import { EMPTY, of } from 'rxjs';
import { checkUrlExists, urlFormatValidator } from '../../utils/validators/url.validator';
import { CommonModule } from '@angular/common';
import { Card } from '../../shared/card/card';

@Component({
  selector: 'app-bookmark-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, Card],
  templateUrl: './bookmark-form.html',
  styleUrl: './bookmark-form.scss',
})
export class BookmarkForm implements OnInit {

  form!: FormGroup;
  // True when the user pauses typing for 500ms until the URL is checked for validity. 
  readonly urlChecking = signal(false);
  // True when the URL existence check returns a network error, indicating the URL is unreachable. 
  // Does not indicate other validation errors (e.g. invalid format or duplicate). 
  readonly urlUnreachable = signal(false);

  private readonly destroyRef = inject(DestroyRef);
  
  
  constructor(
    private readonly fb: FormBuilder,
    private readonly bookmarkService: BookmarkService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      url: ['', [Validators.required, urlFormatValidator]],
      label: ['', [Validators.maxLength(50)]],
    });

    /* Checking the url esistence
     * debounceTime(500) - waits for the user to stop typing for 500ms
     * distinctUntilChanged() - only emits when the value changes, preventing unnecessary checks for the same URL
     * switchMap() - cancels the previous check if the user types a new URL before the previous check completes, ensuring only the latest URL is validated
     * Errors are written directly to the url form control, which allows the template to display appropriate error messages based on the validation state.
     */

    this.urlControl.valueChanges
    .pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.urlChecking.set(true);
        this.urlUnreachable.set(false);
        this.urlControl.setErrors(null);
      }),
      switchMap(url =>
      {
        // Only bail on sync validator errors (required / invalid format).
        // Do NOT check urlControl.invalid — it may carry stale async errors
        // (e.g. urlDuplicate) that would prevent re-validation on new input.
        if (!url || this.urlControl.hasError('required') || this.urlControl.hasError('invalidUrl')) {
          this.urlChecking.set(false);
          return EMPTY;
        }

        // Duplicate check is synchronous — no network call needed.
        if (this.bookmarkService.isDuplicate(url)) {
          return of({ urlDuplicate: true });
        }

        this.urlChecking.set(true);
        return checkUrlExists(url);
      }
      ),
      takeUntilDestroyed(this.destroyRef)
    )
    .subscribe(result => {
      if (result && 'urlUnreachable' in result) {
        this.urlUnreachable.set(true);
        this.urlControl.setErrors(null);
      } else {
        this.urlUnreachable.set(false);
        this.urlControl.setErrors(result);
      }
      this.urlChecking.set(false);
    });
    
  }

  

  get urlControl() {
    return this.form.get('url')!;
  }

  get labelControl() {
    return this.form.get('label')!;
  }


  onSubmit(): void {
    if (this.form.invalid) return;
    
    const { url, label } = this.form.value;
    this.bookmarkService.createBookmark(url, label);
    this.router.navigate(['/results']);
  }

}
