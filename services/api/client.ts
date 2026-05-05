// services/api/client.ts
// Merkezi API istemcisi

import { API_BASE_URL, API_TIMEOUT } from '../../constants/api';
import { ApiResponse } from '../../types/api';

/**
 * Timeout ile fetch wrapper
 */
async function fetchWithTimeout(
    url: string,
    options: RequestInit = {},
    timeout: number = API_TIMEOUT
): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal,
        });
        return response;
    } finally {
        clearTimeout(timeoutId);
    }
}

/**
 * Base API client
 */
export async function apiClient<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;

    try {
        const response = await fetchWithTimeout(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        });

        const data: ApiResponse<T> = await response.json();
        return data;
    } catch (error) {
        // Timeout veya network hatası
        if (error instanceof Error && error.name === 'AbortError') {
            return {
                success: false,
                data: null,
                count: 0,
                error: 'Request timeout',
                errorCode: '20',
                message: 'İstek zaman aşımına uğradı',
                timestamp: new Date().toISOString(),
            };
        }

        return {
            success: false,
            data: null,
            count: 0,
            error: error instanceof Error ? error.message : 'Unknown error',
            errorCode: '20',
            message: 'Veri çekilemedi',
            timestamp: new Date().toISOString(),
        };
    }
}

export default apiClient;
