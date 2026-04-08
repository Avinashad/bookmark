
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { from, Observable, of } from 'rxjs';
import { catchError, finalize, map } from 'rxjs/operators';


const URL_REGEX = new RegExp(
  '^https?:\\/\\/' +
  '(?!www\\.[a-zA-Z0-9-]+([/?#]|$))' +
  '(?:[a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,}' +
  '([/?#][^\\s]*)?$'
);

export const urlFormatValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const value: string = control.value ?? '';
  // Allow empty values — required validator handles that separately.
  if (!value) return null;
  return URL_REGEX.test(value) ? null : { invalidUrl: true };
};

const FETCH_TIMEOUT_MS = 5000;

export function checkUrlExists(value: string): Observable<ValidationErrors | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  return from(
    fetch(value, { method: 'HEAD', signal: controller.signal })
  ).pipe(
    map(response => response.ok ? null : { urlUnreachable: true }),
    catchError(() => of({ urlUnreachable: true })),
    finalize(() => {
      clearTimeout(timeoutId);
      controller.abort();
    })
  );
}
