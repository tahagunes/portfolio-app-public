// services/api/fetchers/goldFetcher.ts
// Altın/Gümüş fiyat ve arama işlemleri

import { ENDPOINTS } from '../../../constants/api';
import { ApiResponse, AssetData } from '../../../types/api';
import { normalizeTurkish } from '../../../utils/turkish';
import { apiClient } from '../client';

/**
 * Popüler altın/gümüş türlerini getir (varsayılan liste)
 */
export async function fetchPopularGold(): Promise<ApiResponse<AssetData[]>> {
    return apiClient<AssetData[]>(ENDPOINTS.GOLD);
}

/**
 * Altın/Gümüş fiyatı getir
 */
export async function fetchGoldPrice(code: string): Promise<ApiResponse<AssetData>> {
    return apiClient<AssetData>(`${ENDPOINTS.GOLD}?code=${encodeURIComponent(code)}`);
}

/**
 * Altın/Gümüş ara (Turkish karakter normalizasyonu ile)
 */
export async function searchGold(query: string): Promise<ApiResponse<AssetData[]>> {
    const normalizedQuery = normalizeTurkish(query);
    return apiClient<AssetData[]>(`${ENDPOINTS.SEARCH.GOLD}?q=${encodeURIComponent(normalizedQuery)}`);
}
