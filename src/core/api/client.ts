/**
 * API Client
 *
 * Centralized HTTP client using Axios with interceptors for:
 * - Authentication
 * - Error handling
 * - Request/response logging
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { config } from '@config/environments';

/**
 * API Client Class
 */
class APIClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.api.url,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Setup request/response interceptors
   */
  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      request => {
        // Add auth token if available
        // TODO: Get token from secure storage
        // const token = await storage.get('auth_token');
        // if (token) {
        //   request.headers.Authorization = `Bearer ${token}`;
        // }

        if (config.debug.enabled) {
          console.log('[API] Request:', request.method?.toUpperCase(), request.url);
        }

        return request;
      },
      error => {
        console.error('[API] Request error:', error);
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.client.interceptors.response.use(
      response => {
        if (config.debug.enabled) {
          console.log('[API] Response:', response.status, response.config.url);
        }
        return response;
      },
      (error: AxiosError) => {
        console.error('[API] Response error:', error.response?.status, error.message);

        // Handle specific error codes
        if (error.response?.status === 401) {
          // TODO: Handle unauthorized (logout user)
        }

        return Promise.reject(error);
      },
    );
  }

  /**
   * GET request
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  /**
   * POST request
   */
  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  /**
   * PATCH request
   */
  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.patch<T>(url, data, config);
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }
}

export const apiClient = new APIClient();
