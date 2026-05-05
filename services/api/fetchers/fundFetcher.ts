// services/api/fetchers/fundFetcher.ts
// Yatırım fonu fiyat ve arama işlemleri

import { ENDPOINTS } from '../../../constants/api';
import { ApiResponse, AssetData } from '../../../types/api';
import { apiClient } from '../client';

/**
 * Popüler fonları getir (varsayılan liste)
 */
export async function fetchPopularFunds(): Promise<ApiResponse<AssetData[]>> {
    return apiClient<AssetData[]>(ENDPOINTS.FUND);
}

/**
 * Fon fiyatı getir
 */
export async function fetchFundPrice(symbol: string): Promise<ApiResponse<AssetData>> {
    return apiClient<AssetData>(`${ENDPOINTS.FUND}?symbol=${encodeURIComponent(symbol)}`);
}

/**
 * Fon ara
 */
export async function searchFund(query: string): Promise<ApiResponse<AssetData[]>> {
    return apiClient<AssetData[]>(`${ENDPOINTS.SEARCH.FUND}?q=${encodeURIComponent(query)}`);
}
