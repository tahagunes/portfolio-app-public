// services/api/fetchers/currencyFetcher.ts
// Döviz kuru fiyat ve arama işlemleri

import { ENDPOINTS } from '../../../constants/api';
import { ApiResponse, AssetData } from '../../../types/api';
import { apiClient } from '../client';

/**
 * Popüler dövizleri getir (varsayılan liste)
 */
export async function fetchPopularCurrencies(): Promise<ApiResponse<AssetData[]>> {
    return apiClient<AssetData[]>(ENDPOINTS.CURRENCY);
}

/**
 * Döviz kuru getir
 */
export async function fetchCurrencyRate(
    from: string,
    to: string = 'TRY'
): Promise<ApiResponse<AssetData>> {
    return apiClient<AssetData>(
        `${ENDPOINTS.CURRENCY}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
    );
}

/**
 * Döviz ara
 */
export async function searchCurrency(query: string): Promise<ApiResponse<AssetData[]>> {
    return apiClient<AssetData[]>(`${ENDPOINTS.SEARCH.CURRENCY}?q=${encodeURIComponent(query)}`);
}
