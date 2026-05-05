// services/api/fetchers/stockFetcher.ts
// Hisse senedi fiyat ve arama işlemleri

import { ENDPOINTS } from '../../../constants/api';
import { ApiResponse, AssetData } from '../../../types/api';
import { apiClient } from '../client';

/**
 * Popüler hisse senetlerini getir (varsayılan liste)
 */
export async function fetchPopularStocks(): Promise<ApiResponse<AssetData[]>> {
    return apiClient<AssetData[]>(ENDPOINTS.STOCK);
}

/**
 * Hisse senedi fiyatı getir
 */
export async function fetchStockPrice(symbol: string): Promise<ApiResponse<AssetData>> {
    return apiClient<AssetData>(`${ENDPOINTS.STOCK}?symbol=${encodeURIComponent(symbol)}`);
}

/**
 * Hisse senedi ara
 */
export async function searchStock(query: string): Promise<ApiResponse<AssetData[]>> {
    return apiClient<AssetData[]>(`${ENDPOINTS.SEARCH.STOCK}?q=${encodeURIComponent(query)}`);
}
