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

  it('returns { invalidUrl: true } for URL with no TLD', () => {
    expect(validate('http://asdasd')).toEqual({ invalidUrl: true });
  });

  it('returns { invalidUrl: true } for URL with trailing dot and no TLD', () => {
    expect(validate('http://asdasd.')).toEqual({ invalidUrl: true });
  });

  it('returns { invalidUrl: true } for www. without a domain and TLD', () => {
    expect(validate('https://www.cos')).toEqual({ invalidUrl: true });
  });

  it('returns null for www. with domain and TLD', () => {
    expect(validate('https://www.google.com')).toBeNull();
  });

  it('returns null for subdomain URLs', () => {
    expect(validate('https://api.example.com')).toBeNull();
  });

  it('returns null for country code TLDs', () => {
    expect(validate('https://www.example.co.uk')).toBeNull();
  });
});

describe('checkUrlExists', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null when fetch responds with ok', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true } as Response);
    const result = await firstValueFrom(checkUrlExists('https://example.com'));
    expect(result).toBeNull();
  });

  it('returns { urlUnreachable: true } when response is not ok', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false } as Response);
    const result = await firstValueFrom(checkUrlExists('https://example.com'));
    expect(result).toEqual({ urlUnreachable: true });
  });

  it('returns { urlUnreachable: true } when fetch throws', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));
    const result = await firstValueFrom(checkUrlExists('https://example.com'));
    expect(result).toEqual({ urlUnreachable: true });
  });
});
