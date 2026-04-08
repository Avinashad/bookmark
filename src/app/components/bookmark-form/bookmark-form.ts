import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnChanges,
  OnInit,
  output,
  signal,
  SimpleChanges
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BookmarkService } from '../../services/bookmark.service';
import { debounceTime, tap, switchMap, distinctUntilChanged } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, of } from 'rxjs';
import { checkUrlExists, urlFormatValidator } from '../../utils/validators/url.validator';
import { CommonModule } from '@angular/common';
import { Card } from '../../shared/card/card';
import { Bookmark } from '../../models/bookmark.model';

@Component({
  selector: 'app-bookmark-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, Card],
  templateUrl: './bookmark-form.html',
  styleUrl: './bookmark-form.scss',
})
export class BookmarkForm implements OnInit, OnChanges {

  /** Bookmark to edit, or null in add mode. */
  editTarget = input<Bookmark | null>(null);

  /** Emits when an edit is saved or cancelled. */
  editComplete = output<void>();

  form!: FormGroup;
  readonly urlChecking = signal(false);
  readonly urlUnreachable = signal(false);

  readonly isEditMode = computed(() => this.editTarget() !== null);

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

    this.urlControl.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        tap(() => {
          this.urlUnreachable.set(false);
        }),
        switchMap(url => {
          const hasFormatError =
            this.urlControl.hasError('required') ||
            this.urlControl.hasError('invalidUrl');
          if (!url || hasFormatError) {
            return EMPTY;
          }

          // Clear previous async errors now that format is valid
          this.urlControl.setErrors(null);

          const excludeId = this.editTarget()?.id;
          if (this.bookmarkService.isDuplicate(url, excludeId)) {
            return of({ urlDuplicate: true });
          }

          this.urlChecking.set(true);
          return checkUrlExists(url);
        }),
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

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editTarget'] && this.form) {
      const target = this.editTarget();
      if (target) {
        this.form.patchValue({ url: target.url, label: target.label });
      } else {
        this.form.reset();
      }
    }
  }

  get urlControl() {
    return this.form.get('url')!;
  }

  get labelControl() {
    return this.form.get('label')!;
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const { url, label } = this.form.value as { url: string; label: string };
    const target = this.editTarget();

    if (this.isEditMode() && target) {
      this.bookmarkService.update(target.id, { url, label });
      this.editComplete.emit();
      this.form.reset();
    } else {
      this.bookmarkService.add(url, label);
      this.router.navigate(['/results'], { state: { url } });
    }
  }

  onCancel(): void {
    this.editComplete.emit();
    this.form.reset();
  }
}
