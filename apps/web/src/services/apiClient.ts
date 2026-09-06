/**
 * Centralized API Client for ConstructERP Web App
 * Automatically injects JWT Bearer Authorization header and x-tenant-subdomain header.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  statusCode?: number;
}

export class ApiClient {
  private static getHeaders(customHeaders: Record<string, string> = {}): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customHeaders,
    };

    // Attach JWT Token if available in localStorage
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('erp_token') || localStorage.getItem('accessToken');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Attach Subdomain header if on a dynamic subdomain
      const host = window.location.host;
      const parts = host.split('.');
      if (parts.length > 2 && parts[0] !== 'www') {
        headers['x-tenant-subdomain'] = parts[0];
      }
    }

    return headers;
  }

  static async get<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Bir ağ hatası oluştu.' }));
      throw new Error(err.message || 'API Hatası');
    }

    return res.json();
  }

  static async post<T>(endpoint: string, body: any): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Bir ağ hatası oluştu.' }));
      throw new Error(err.message || 'API Hatası');
    }

    return res.json();
  }

  static async patch<T>(endpoint: string, body: any): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Bir ağ hatası oluştu.' }));
      throw new Error(err.message || 'API Hatası');
    }

    return res.json();
  }

  static async delete<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Bir ağ hatası oluştu.' }));
      throw new Error(err.message || 'API Hatası');
    }

    return res.json();
  }
}
