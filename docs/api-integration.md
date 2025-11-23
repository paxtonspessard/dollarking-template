# API Integration Guide

## Overview

This document describes the API integration architecture, patterns, and best practices for our React Native application. We use a layered approach with Axios for HTTP requests, React Query for server state management, and TypeScript for type safety.

---

## Table of Contents

1. [Architecture](#architecture)
2. [API Client Setup](#api-client-setup)
3. [Authentication](#authentication)
4. [Error Handling](#error-handling)
5. [Request/Response Interceptors](#requestresponse-interceptors)
6. [Retry Logic](#retry-logic)
7. [Caching Strategy](#caching-strategy)
8. [Type Safety](#type-safety)
9. [React Query Integration](#react-query-integration)
10. [Offline Support](#offline-support)
11. [Testing](#testing)
12. [Best Practices](#best-practices)

---

## Architecture

### API Layer Structure

```
src/shared/services/api/
├── client.ts                 # Axios instance configuration
├── endpoints.ts              # API endpoint definitions
├── interceptors.ts           # Request/response interceptors
├── retry.ts                  # Retry logic
├── cache.ts                  # Response caching
├── errorHandler.ts           # Centralized error handling
├── types.ts                  # API types
└── index.ts                  # Public API exports
```

### Data Flow

```
Component
    ↓
React Query Hook (useQuery/useMutation)
    ↓
Service Layer (authService.login)
    ↓
API Client (axios instance)
    ↓
Request Interceptors (auth, logging)
    ↓
HTTP Request → Backend API
    ↓
HTTP Response
    ↓
Response Interceptors (error handling, transformation)
    ↓
Cache Layer (React Query cache)
    ↓
Component Update
```

---

## API Client Setup

### Base Configuration

```typescript
// src/shared/services/api/client.ts
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import Config from 'react-native-config';
import { requestInterceptor, responseInterceptor, errorInterceptor } from './interceptors';
import { setupRetry } from './retry';

// API Client Configuration
const API_CONFIG: AxiosRequestConfig = {
  baseURL: Config.API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-App-Version': Config.APP_VERSION,
    'X-Platform': Platform.OS,
  },
};

// Create Axios instance
export const apiClient: AxiosInstance = axios.create(API_CONFIG);

// Setup retry logic
setupRetry(apiClient);

// Request interceptor
apiClient.interceptors.request.use(
  requestInterceptor,
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  responseInterceptor,
  errorInterceptor
);

export default apiClient;
```

### Environment Configuration

```typescript
// config/env/.env.ios.production
API_BASE_URL=https://api.production.com
API_TIMEOUT=30000
APP_VERSION=1.0.0

// config/env/.env.ios.staging
API_BASE_URL=https://api.staging.com
API_TIMEOUT=30000
APP_VERSION=1.0.0-staging

// config/env/.env.development
API_BASE_URL=http://localhost:3000
API_TIMEOUT=30000
APP_VERSION=1.0.0-dev
```

---

## Authentication

### Token Management

```typescript
// src/shared/services/api/auth.ts
import { apiClient } from './client';
import { SecureStorage } from '@shared/services/storage';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

export class AuthTokenManager {
  // Store tokens securely
  static async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await SecureStorage.set(TOKEN_KEY, accessToken);
    await SecureStorage.set(REFRESH_TOKEN_KEY, refreshToken);
  }

  // Get access token
  static async getAccessToken(): Promise<string | null> {
    return await SecureStorage.get(TOKEN_KEY);
  }

  // Get refresh token
  static async getRefreshToken(): Promise<string | null> {
    return await SecureStorage.get(REFRESH_TOKEN_KEY);
  }

  // Clear tokens (logout)
  static async clearTokens(): Promise<void> {
    await SecureStorage.remove(TOKEN_KEY);
    await SecureStorage.remove(REFRESH_TOKEN_KEY);
  }

  // Check if user is authenticated
  static async isAuthenticated(): Promise<boolean> {
    const token = await this.getAccessToken();
    return !!token;
  }
}
```

### Token Refresh Flow

```typescript
// src/shared/services/api/tokenRefresh.ts
import { apiClient } from './client';
import { AuthTokenManager } from './auth';

let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

// Subscribe to token refresh
function subscribeTokenRefresh(callback: (token: string) => void): void {
  refreshSubscribers.push(callback);
}

// Notify subscribers when token is refreshed
function onTokenRefreshed(token: string): void {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
}

// Refresh access token
export async function refreshAccessToken(): Promise<string> {
  try {
    const refreshToken = await AuthTokenManager.getRefreshToken();

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiClient.post('/auth/refresh', {
      refreshToken,
    });

    const { accessToken, refreshToken: newRefreshToken } = response.data;

    await AuthTokenManager.setTokens(accessToken, newRefreshToken);

    return accessToken;
  } catch (error) {
    // Refresh failed, logout user
    await AuthTokenManager.clearTokens();
    throw error;
  }
}

// Handle 401 errors with token refresh
export async function handle401Error(error: any): Promise<any> {
  const originalRequest = error.config;

  if (error.response?.status === 401 && !originalRequest._retry) {
    if (isRefreshing) {
      // Wait for token refresh
      return new Promise((resolve) => {
        subscribeTokenRefresh((token: string) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(apiClient(originalRequest));
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const newToken = await refreshAccessToken();
      isRefreshing = false;
      onTokenRefreshed(newToken);

      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      isRefreshing = false;
      return Promise.reject(refreshError);
    }
  }

  return Promise.reject(error);
}
```

---

## Error Handling

### Error Types

```typescript
// src/shared/services/api/types.ts
export enum ApiErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
  CLIENT_ERROR = 'CLIENT_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface ApiError {
  type: ApiErrorType;
  message: string;
  statusCode?: number;
  details?: any;
  originalError?: Error;
}

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ValidationError {
  field: string;
  message: string;
}
```

### Error Handler

```typescript
// src/shared/services/api/errorHandler.ts
import { AxiosError } from 'axios';
import { ApiError, ApiErrorType, ValidationError } from './types';
import { crashReporting } from '@shared/services/monitoring';

export function handleApiError(error: AxiosError): ApiError {
  // Network error (no response)
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return {
        type: ApiErrorType.TIMEOUT_ERROR,
        message: 'Request timeout. Please check your connection and try again.',
        originalError: error,
      };
    }

    return {
      type: ApiErrorType.NETWORK_ERROR,
      message: 'Network error. Please check your connection and try again.',
      originalError: error,
    };
  }

  const { status, data } = error.response;

  // Authentication error (401, 403)
  if (status === 401 || status === 403) {
    return {
      type: ApiErrorType.AUTHENTICATION_ERROR,
      message: data?.message || 'Authentication failed. Please login again.',
      statusCode: status,
      details: data,
      originalError: error,
    };
  }

  // Validation error (422)
  if (status === 422) {
    return {
      type: ApiErrorType.VALIDATION_ERROR,
      message: data?.message || 'Validation failed.',
      statusCode: status,
      details: data?.errors as ValidationError[],
      originalError: error,
    };
  }

  // Client error (4xx)
  if (status >= 400 && status < 500) {
    return {
      type: ApiErrorType.CLIENT_ERROR,
      message: data?.message || 'Client error occurred.',
      statusCode: status,
      details: data,
      originalError: error,
    };
  }

  // Server error (5xx)
  if (status >= 500) {
    // Report server errors to crash reporting
    crashReporting.captureException(error, {
      tags: { type: 'api_server_error' },
      extra: { status, url: error.config?.url },
    });

    return {
      type: ApiErrorType.SERVER_ERROR,
      message: 'Server error. Please try again later.',
      statusCode: status,
      details: data,
      originalError: error,
    };
  }

  // Unknown error
  return {
    type: ApiErrorType.UNKNOWN_ERROR,
    message: 'An unexpected error occurred.',
    statusCode: status,
    details: data,
    originalError: error,
  };
}

// User-friendly error messages
export function getUserFriendlyErrorMessage(error: ApiError): string {
  switch (error.type) {
    case ApiErrorType.NETWORK_ERROR:
      return 'No internet connection. Please check your network.';
    case ApiErrorType.TIMEOUT_ERROR:
      return 'Request took too long. Please try again.';
    case ApiErrorType.AUTHENTICATION_ERROR:
      return 'Your session has expired. Please login again.';
    case ApiErrorType.VALIDATION_ERROR:
      return error.message;
    case ApiErrorType.SERVER_ERROR:
      return 'Our servers are experiencing issues. Please try again later.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
```

---

## Request/Response Interceptors

### Request Interceptor

```typescript
// src/shared/services/api/interceptors.ts
import { AxiosRequestConfig } from 'axios';
import { AuthTokenManager } from './auth';
import { analytics } from '@shared/services/analytics';

export async function requestInterceptor(
  config: AxiosRequestConfig
): Promise<AxiosRequestConfig> {
  // Add authentication token
  const token = await AuthTokenManager.getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Add request ID for tracking
  const requestId = generateRequestId();
  if (config.headers) {
    config.headers['X-Request-ID'] = requestId;
  }

  // Log request (development only)
  if (__DEV__) {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
      headers: config.headers,
      params: config.params,
      data: config.data,
    });
  }

  // Track API calls in analytics
  analytics.trackApiCall({
    method: config.method,
    url: config.url,
    requestId,
  });

  return config;
}

// Generate unique request ID
function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
```

### Response Interceptor

```typescript
// src/shared/services/api/interceptors.ts
import { AxiosResponse } from 'axios';

export function responseInterceptor(
  response: AxiosResponse
): AxiosResponse {
  // Log response (development only)
  if (__DEV__) {
    console.log(`[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
      status: response.status,
      data: response.data,
    });
  }

  // Transform response data if needed
  if (response.data?.data !== undefined) {
    // Backend wraps data in { data: ... } format
    return {
      ...response,
      data: response.data.data,
    };
  }

  return response;
}
```

### Error Interceptor

```typescript
// src/shared/services/api/interceptors.ts
import { AxiosError } from 'axios';
import { handleApiError } from './errorHandler';
import { handle401Error } from './tokenRefresh';

export async function errorInterceptor(error: AxiosError): Promise<any> {
  // Handle 401 errors (token refresh)
  if (error.response?.status === 401) {
    return handle401Error(error);
  }

  // Log error (development only)
  if (__DEV__) {
    console.error('[API Error]', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
    });
  }

  // Transform error to ApiError
  const apiError = handleApiError(error);

  return Promise.reject(apiError);
}
```

---

## Retry Logic

### Retry Configuration

```typescript
// src/shared/services/api/retry.ts
import { AxiosInstance, AxiosError } from 'axios';
import axiosRetry from 'axios-retry';

export function setupRetry(axiosInstance: AxiosInstance): void {
  axiosRetry(axiosInstance, {
    retries: 3,
    retryDelay: axiosRetry.exponentialDelay,
    retryCondition: (error: AxiosError) => {
      // Retry on network errors
      if (!error.response) {
        return true;
      }

      // Retry on specific status codes
      const retryStatusCodes = [408, 429, 500, 502, 503, 504];
      return retryStatusCodes.includes(error.response.status);
    },
    onRetry: (retryCount, error, requestConfig) => {
      if (__DEV__) {
        console.log(
          `[Retry ${retryCount}] ${requestConfig.method?.toUpperCase()} ${requestConfig.url}`
        );
      }
    },
  });
}
```

---

## Caching Strategy

### Cache Configuration

```typescript
// src/shared/services/api/cache.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MMKV } from 'react-native-mmkv';

// MMKV for high-performance caching
const cache = new MMKV({
  id: 'api-cache',
  encryptionKey: 'your-encryption-key',
});

export class ApiCache {
  // Set cache with TTL
  static set(key: string, value: any, ttl: number = 300000): void {
    const item = {
      value,
      expiry: Date.now() + ttl,
    };
    cache.set(key, JSON.stringify(item));
  }

  // Get from cache
  static get<T = any>(key: string): T | null {
    const item = cache.getString(key);
    if (!item) return null;

    const parsed = JSON.parse(item);

    // Check if expired
    if (Date.now() > parsed.expiry) {
      this.remove(key);
      return null;
    }

    return parsed.value;
  }

  // Remove from cache
  static remove(key: string): void {
    cache.delete(key);
  }

  // Clear all cache
  static clear(): void {
    cache.clearAll();
  }

  // Generate cache key
  static generateKey(endpoint: string, params?: any): string {
    const paramsString = params ? JSON.stringify(params) : '';
    return `${endpoint}:${paramsString}`;
  }
}
```

---

## Type Safety

### API Endpoint Types

```typescript
// src/shared/services/api/types.ts

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

// Generic list response
export interface ListResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

// Generic pagination params
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}
```

### Endpoint Definitions

```typescript
// src/shared/services/api/endpoints.ts
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',

  // User
  GET_USER: '/user/me',
  UPDATE_USER: '/user/me',
  DELETE_USER: '/user/me',

  // Profile
  GET_PROFILE: (userId: string) => `/users/${userId}/profile`,
  UPDATE_PROFILE: (userId: string) => `/users/${userId}/profile`,

  // ... other endpoints
} as const;
```

---

## React Query Integration

### Query Client Setup

```typescript
// src/shared/services/api/queryClient.ts
import { QueryClient } from '@tanstack/react-query';
import { ApiCache } from './cache';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});
```

### Custom Query Hooks

```typescript
// src/features/auth/hooks/useLogin.ts
import { useMutation, UseMutationResult } from '@tanstack/react-query';
import { authService } from '../services/authService';
import { LoginRequest, LoginResponse } from '@shared/services/api/types';
import { ApiError } from '@shared/services/api/errorHandler';

export function useLogin(): UseMutationResult<
  LoginResponse,
  ApiError,
  LoginRequest
> {
  return useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: (data) => {
      // Handle successful login
      console.log('Login successful', data);
    },
    onError: (error) => {
      // Handle login error
      console.error('Login failed', error);
    },
  });
}

// Usage in component
function LoginScreen() {
  const loginMutation = useLogin();

  const handleLogin = async () => {
    try {
      await loginMutation.mutateAsync({
        email: 'user@example.com',
        password: 'password123',
      });
    } catch (error) {
      // Error already handled in onError
    }
  };

  return (
    <Button
      onPress={handleLogin}
      loading={loginMutation.isLoading}
      disabled={loginMutation.isLoading}
    >
      Login
    </Button>
  );
}
```

### Query Hook with Caching

```typescript
// src/features/profile/hooks/useProfile.ts
import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { profileService } from '../services/profileService';
import { User } from '@shared/services/api/types';
import { ApiError } from '@shared/services/api/errorHandler';

export function useProfile(userId: string): UseQueryResult<User, ApiError> {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: () => profileService.getProfile(userId),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!userId, // Only run if userId exists
  });
}

// Usage in component
function ProfileScreen({ userId }: { userId: string }) {
  const { data: profile, isLoading, error } = useProfile(userId);

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!profile) return null;

  return <ProfileView profile={profile} />;
}
```

---

## Offline Support

### Offline Queue

```typescript
// src/shared/services/offline/queueManager.ts
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'offline-queue' });

export interface QueuedRequest {
  id: string;
  method: string;
  url: string;
  data?: any;
  timestamp: number;
  retries: number;
}

export class OfflineQueueManager {
  private static QUEUE_KEY = 'offline_requests';
  private static MAX_RETRIES = 3;

  // Add request to queue
  static enqueue(request: Omit<QueuedRequest, 'id' | 'timestamp' | 'retries'>): void {
    const queue = this.getQueue();
    const queuedRequest: QueuedRequest = {
      ...request,
      id: generateId(),
      timestamp: Date.now(),
      retries: 0,
    };
    queue.push(queuedRequest);
    this.saveQueue(queue);
  }

  // Get all queued requests
  static getQueue(): QueuedRequest[] {
    const queue = storage.getString(this.QUEUE_KEY);
    return queue ? JSON.parse(queue) : [];
  }

  // Save queue
  private static saveQueue(queue: QueuedRequest[]): void {
    storage.set(this.QUEUE_KEY, JSON.stringify(queue));
  }

  // Process queue when online
  static async processQueue(): Promise<void> {
    const queue = this.getQueue();
    const processed: string[] = [];

    for (const request of queue) {
      try {
        await apiClient.request({
          method: request.method,
          url: request.url,
          data: request.data,
        });
        processed.push(request.id);
      } catch (error) {
        request.retries++;
        if (request.retries >= this.MAX_RETRIES) {
          processed.push(request.id);
        }
      }
    }

    // Remove processed requests
    const remaining = queue.filter((r) => !processed.includes(r.id));
    this.saveQueue(remaining);
  }

  // Clear queue
  static clearQueue(): void {
    storage.delete(this.QUEUE_KEY);
  }
}
```

### Network Detection

```typescript
// src/shared/services/offline/networkDetector.ts
import NetInfo from '@react-native-community/netinfo';
import { OfflineQueueManager } from './queueManager';

export class NetworkDetector {
  private static listeners: Array<(isConnected: boolean) => void> = [];

  // Initialize network listener
  static initialize(): void {
    NetInfo.addEventListener((state) => {
      const isConnected = state.isConnected && state.isInternetReachable;

      if (isConnected) {
        // Process offline queue when back online
        OfflineQueueManager.processQueue();
      }

      // Notify listeners
      this.listeners.forEach((listener) => listener(isConnected));
    });
  }

  // Subscribe to network changes
  static subscribe(callback: (isConnected: boolean) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  // Check current network status
  static async isConnected(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected && state.isInternetReachable;
  }
}
```

---

## Testing

### API Client Tests

```typescript
// __tests__/unit/services/api/client.test.ts
import { apiClient } from '@shared/services/api/client';
import MockAdapter from 'axios-mock-adapter';

describe('API Client', () => {
  let mock: MockAdapter;

  beforeEach(() => {
    mock = new MockAdapter(apiClient);
  });

  afterEach(() => {
    mock.restore();
  });

  it('should make successful GET request', async () => {
    const data = { id: 1, name: 'Test' };
    mock.onGet('/test').reply(200, data);

    const response = await apiClient.get('/test');
    expect(response.data).toEqual(data);
  });

  it('should handle network errors', async () => {
    mock.onGet('/test').networkError();

    await expect(apiClient.get('/test')).rejects.toMatchObject({
      type: 'NETWORK_ERROR',
    });
  });

  it('should retry on 500 errors', async () => {
    mock
      .onGet('/test')
      .replyOnce(500)
      .onGet('/test')
      .replyOnce(500)
      .onGet('/test')
      .reply(200, { success: true });

    const response = await apiClient.get('/test');
    expect(response.data).toEqual({ success: true });
  });
});
```

### Service Tests

```typescript
// __tests__/unit/features/auth/authService.test.ts
import { authService } from '@features/auth/services/authService';
import { apiClient } from '@shared/services/api/client';
import MockAdapter from 'axios-mock-adapter';

describe('Auth Service', () => {
  let mock: MockAdapter;

  beforeEach(() => {
    mock = new MockAdapter(apiClient);
  });

  afterEach(() => {
    mock.restore();
  });

  it('should login successfully', async () => {
    const credentials = { email: 'test@test.com', password: 'password' };
    const response = {
      user: { id: '1', email: 'test@test.com', name: 'Test User' },
      accessToken: 'token123',
      refreshToken: 'refresh123',
    };

    mock.onPost('/auth/login').reply(200, response);

    const result = await authService.login(credentials);
    expect(result).toEqual(response);
  });

  it('should handle login failure', async () => {
    const credentials = { email: 'test@test.com', password: 'wrong' };

    mock.onPost('/auth/login').reply(401, {
      message: 'Invalid credentials',
    });

    await expect(authService.login(credentials)).rejects.toMatchObject({
      type: 'AUTHENTICATION_ERROR',
    });
  });
});
```

---

## Best Practices

### 1. Always Use TypeScript Types

```typescript
// ✅ Good
interface CreatePostRequest {
  title: string;
  content: string;
}

async function createPost(data: CreatePostRequest): Promise<Post> {
  return apiClient.post('/posts', data);
}

// ❌ Bad
async function createPost(data: any): Promise<any> {
  return apiClient.post('/posts', data);
}
```

### 2. Centralize API Calls in Service Layer

```typescript
// ✅ Good - services/authService.ts
export const authService = {
  login: (credentials: LoginRequest) =>
    apiClient.post(API_ENDPOINTS.LOGIN, credentials),
  logout: () =>
    apiClient.post(API_ENDPOINTS.LOGOUT),
};

// Use in hooks
const { mutate } = useMutation(authService.login);

// ❌ Bad - Direct API calls in components
const { mutate } = useMutation((data) => apiClient.post('/auth/login', data));
```

### 3. Handle Errors Gracefully

```typescript
// ✅ Good
try {
  await loginMutation.mutateAsync(credentials);
  navigation.navigate('Home');
} catch (error) {
  const message = getUserFriendlyErrorMessage(error);
  showToast(message);
}

// ❌ Bad
loginMutation.mutate(credentials);
// No error handling
```

### 4. Use React Query for Server State

```typescript
// ✅ Good - React Query manages caching, refetching
const { data, isLoading } = useQuery({
  queryKey: ['posts'],
  queryFn: () => postService.getPosts(),
});

// ❌ Bad - Manual state management
const [posts, setPosts] = useState([]);
const [loading, setLoading] = useState(false);

useEffect(() => {
  setLoading(true);
  postService.getPosts()
    .then(setPosts)
    .finally(() => setLoading(false));
}, []);
```

### 5. Implement Proper Cache Invalidation

```typescript
// ✅ Good
const createPostMutation = useMutation({
  mutationFn: postService.createPost,
  onSuccess: () => {
    // Invalidate posts query to refetch
    queryClient.invalidateQueries({ queryKey: ['posts'] });
  },
});

// ❌ Bad - No cache invalidation, stale data
const createPostMutation = useMutation(postService.createPost);
```

### 6. Use Optimistic Updates

```typescript
// ✅ Good - Optimistic update for better UX
const likeMutation = useMutation({
  mutationFn: (postId) => postService.likePost(postId),
  onMutate: async (postId) => {
    await queryClient.cancelQueries({ queryKey: ['post', postId] });
    const previous = queryClient.getQueryData(['post', postId]);

    queryClient.setQueryData(['post', postId], (old) => ({
      ...old,
      likes: old.likes + 1,
      isLiked: true,
    }));

    return { previous };
  },
  onError: (err, postId, context) => {
    queryClient.setQueryData(['post', postId], context.previous);
  },
});
```

### 7. Implement Request Deduplication

React Query handles this automatically, but for direct API calls:

```typescript
// Deduplicate concurrent requests
const pendingRequests = new Map();

async function deduplicatedRequest(key: string, requestFn: () => Promise<any>) {
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }

  const promise = requestFn().finally(() => {
    pendingRequests.delete(key);
  });

  pendingRequests.set(key, promise);
  return promise;
}
```

### 8. Log API Calls in Development

```typescript
// Development-only logging
if (__DEV__) {
  apiClient.interceptors.request.use((config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  });
}
```

### 9. Set Appropriate Timeouts

```typescript
// Different timeouts for different operations
const uploadClient = axios.create({
  ...API_CONFIG,
  timeout: 120000, // 2 minutes for uploads
});

const defaultClient = axios.create({
  ...API_CONFIG,
  timeout: 30000, // 30 seconds for regular requests
});
```

### 10. Monitor API Performance

```typescript
// Track API performance
apiClient.interceptors.response.use((response) => {
  const duration = Date.now() - response.config.metadata?.startTime;

  analytics.trackApiPerformance({
    endpoint: response.config.url,
    method: response.config.method,
    duration,
    status: response.status,
  });

  return response;
});
```

---

## Security Considerations

### 1. Certificate Pinning

```typescript
// For production apps, implement SSL pinning
import { configureCertificatePinning } from '@shared/services/security';

configureCertificatePinning({
  'api.production.com': {
    certificates: ['sha256/AAAAAAAAAA...'],
  },
});
```

### 2. Secure Token Storage

Always use secure storage for tokens (Keychain/Keystore):

```typescript
// ✅ Good
import { SecureStorage } from '@shared/services/storage';
await SecureStorage.set('token', accessToken);

// ❌ Bad
import AsyncStorage from '@react-native-async-storage/async-storage';
await AsyncStorage.setItem('token', accessToken);
```

### 3. Request Signing

For sensitive operations, implement request signing:

```typescript
function signRequest(config: AxiosRequestConfig): AxiosRequestConfig {
  const timestamp = Date.now();
  const signature = generateSignature(config.data, timestamp, SECRET_KEY);

  config.headers['X-Timestamp'] = timestamp;
  config.headers['X-Signature'] = signature;

  return config;
}
```

---

**Last Updated**: 2025-11-22
**Version**: 1.0.0
**Maintained By**: Engineering Team
