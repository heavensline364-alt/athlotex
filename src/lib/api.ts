import type { Language } from '../types';

export const OFFICIAL_LOGO_SRC =
  '/assets/aistudio/825329016_122095233645499915_5869580764154330421_n_c335aded.jpg';

export function formatQar(amount: number, lang: Language = 'en'): string {
  const rounded = Math.round(Number(amount) || 0);
  if (lang === 'ar') {
    return `${rounded.toLocaleString('en-US')} ر.ق`;
  }
  return `QAR ${rounded.toLocaleString('en-US')}`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('X-Requested-With', 'ATHLOTEX-Client');
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(path, {
    ...options,
    credentials: 'include',
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === 'object' && data !== null && 'error' in data
        ? String((data as { error: unknown }).error)
        : `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}
