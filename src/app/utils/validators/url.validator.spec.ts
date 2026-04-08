import { FormControl } from '@angular/forms';
import { urlFormatValidator, checkUrlExists } from './url.validator';
import { firstValueFrom } from 'rxjs';

describe('urlFormatValidator', () => {
  const validate = (value: string) => urlFormatValidator(new FormControl(value));

  it('returns null for empty string (required handles that)', () => {
    expect(validate('')).toBeNull();
  });

  it('returns null for a valid https URL', () => {
    expect(validate('https://example.com')).toBeNull();
  });

  it('returns null for a valid http URL with path', () => {
    expect(validate('http://example.com/path?q=1')).toBeNull();
  });

  it('returns { invalidUrl: true } for missing protocol', () => {
    expect(validate('example.com')).toEqual({ invalidUrl: true });
  });

  it('returns { invalidUrl: true } for ftp protocol', () => {
    expect(validate('ftp://example.com')).toEqual({ invalidUrl: true });
  });

  it('returns { invalidUrl: true } for plain text', () => {
    expect(validate('not a url')).toEqual({ invalidUrl: true });
  });
});

describe('checkUrlExists', () => {
  afterEach(() => {
    (globalThis as any).fetch = undefined;
  });

  it('returns null when fetch responds with ok', async () => {
    vi.spyOn(globalThis, 'fetch').and.returnValue(
      Promise.resolve({ ok: true } as Response)
    );
    const result = await firstValueFrom(checkUrlExists('https://example.com'));
    expect(result).toBeNull();
  });

  it('returns { urlUnreachable: true } when response is not ok', async () => {
    vi.spyOn(globalThis, 'fetch').and.returnValue(
      Promise.resolve({ ok: false } as Response)
    );
    const result = await firstValueFrom(checkUrlExists('https://example.com'));
    expect(result).toEqual({ urlUnreachable: true });
  });

  it('returns { urlUnreachable: true } when fetch throws', async () => {
    vi.spyOn(globalThis, 'fetch').and.returnValue(Promise.reject(new Error('Network error')));
    const result = await firstValueFrom(checkUrlExists('https://example.com'));
    expect(result).toEqual({ urlUnreachable: true });
  });
});
