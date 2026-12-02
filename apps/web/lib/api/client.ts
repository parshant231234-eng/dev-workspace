import type {
  ApiError,
  ApiErrorField,
  ApiResponse,
  Banner,
  Category,
  Coupon,
  PaginatedResponse,
  Product,
  Review,
} from '@/types';
import { STORAGE_KEYS } from '@/constants';

export class ApiClientError extends Error implements ApiError {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly fields?: ApiErrorField[];

  constructor(code: string, message: string, statusCode: number, fields?: ApiErrorField[]) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.statusCode = statusCode;
    this.fields = fields;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  skipAuth?: boolean;
  _retried?: boolean;
}

function getBaseUrl(): string {
  if (typeof window === 'undefined') {
    const internal = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';
    return `${internal}/api/v1`;
  }
  return process.env.NEXT_PUBLIC_API_URL || '/api/v1';
}

function getStoredAccessToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage.getItem(STORAGE_KEYS.accessToken);
  } catch {
    return null;
  }
}

function setStoredAccessToken(token: string | null): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    if (token) {
      window.localStorage.setItem(STORAGE_KEYS.accessToken, token);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.accessToken);
    }
  } catch {
    // Ignore storage quota / privacy mode restrictions cleanly.
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function silentRefreshToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${getBaseUrl()}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        setStoredAccessToken(null);
        return null;
      }
      const json = (await response.json()) as {
        data?: { accessToken?: string };
      };
      const nextToken = json.data?.accessToken ?? null;
      setStoredAccessToken(nextToken);
      return nextToken;
    } catch {
      setStoredAccessToken(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = `${getBaseUrl()}${normalizedPath}`;
  if (!params) {
    return base;
  }
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `${base}?${qs}` : base;
}

function normalizeHttpError(status: number, body: unknown): ApiClientError {
  if (
    body &&
    typeof body === 'object' &&
    'error' in body &&
    body.error &&
    typeof body.error === 'object'
  ) {
    const raw = body.error as Partial<ApiError>;
    return new ApiClientError(
      raw.code || `HTTP_${status}`,
      raw.message || 'Request failed. Please try again.',
      raw.statusCode || status,
      raw.fields,
    );
  }
  return new ApiClientError(
    `HTTP_${status}`,
    status >= 500
      ? 'Server is temporarily unavailable. Please try again shortly.'
      : 'Request could not be completed.',
    status,
  );
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, params, skipAuth, _retried, headers: customHeaders, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const token = getStoredAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      ...rest,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError(
      'NETWORK_ERROR',
      'Unable to connect right now. Check your internet connection and retry.',
      0,
    );
  }

  if (response.status === 401 && !skipAuth && !_retried) {
    const nextToken = await silentRefreshToken();
    if (nextToken) {
      return apiRequest<T>(path, { ...options, _retried: true });
    }
    throw new ApiClientError(
      'UNAUTHORIZED',
      'Your session expired. Please sign in again.',
      401,
    );
  }

  let parsedBody: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      parsedBody = await response.json();
    } catch {
      parsedBody = null;
    }
  }

  if (!response.ok) {
    throw normalizeHttpError(response.status, parsedBody);
  }

  const envelope = parsedBody as ApiResponse<T> | null;
  if (envelope && typeof envelope === 'object' && 'data' in envelope) {
    return envelope.data;
  }

  return parsedBody as T;
}

export const apiClient = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),
};

export interface PincodeServiceabilityResponse {
  pincode: string;
  serviceable: boolean;
  codAvailable: boolean;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  hubName: string;
  message: string;
}

export const catalogApi = {
  getProducts: (params?: Record<string, string | number | boolean | undefined>) =>
    apiClient.get<PaginatedResponse<Product>>('/products', { params, skipAuth: true }),
  getProductBySlug: (slug: string) =>
    apiClient.get<{ product: Product; reviews: Review[]; related: Product[] }>(
      `/products/${encodeURIComponent(slug)}`,
      { skipAuth: true },
    ),
  getCategories: () =>
    apiClient.get<{ items: Category[] }>('/categories', { skipAuth: true }),
  getBanners: (placement?: Banner['placement']) =>
    apiClient.get<{ items: Banner[] }>('/banners', {
      params: placement ? { placement } : undefined,
      skipAuth: true,
    }),
  getCoupons: () =>
    apiClient.get<{ items: Coupon[] }>('/coupons', { skipAuth: true }),
  getReviews: (productId?: string) =>
    apiClient.get<{ items: Review[] }>('/reviews', {
      params: productId ? { productId } : undefined,
      skipAuth: true,
    }),
  checkPincode: (pincode: string) =>
    apiClient.get<PincodeServiceabilityResponse>(
      `/pincode/${encodeURIComponent(pincode)}`,
      { skipAuth: true },
    ),
  subscribeNewsletter: (email: string) =>
    apiClient.post<{ email: string; alreadySubscribed: boolean; couponCode: string }>(
      '/newsletter/subscribe',
      { email },
      { skipAuth: true },
    ),
};
