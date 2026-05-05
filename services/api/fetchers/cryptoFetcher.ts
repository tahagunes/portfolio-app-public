// services/api/fetchers/cryptoFetcher.ts
// Kripto para fiyat ve arama işlemleri

import { ENDPOINTS } from '../../../constants/api';
import { ApiResponse, AssetData } from '../../../types/api';
import { normalizeCryptoSymbol } from '../../../utils/crypto';
import { apiClient } from '../client';

/**
 * Popüler kripto paraları getir (varsayılan liste)
 */
export async function fetchPopularCrypto(): Promise<ApiResponse<AssetData[]>> {
    return apiClient<AssetData[]>(ENDPOINTS.CRYPTO);
}

/**
 * Kripto para fiyatı getir
 */
export async function fetchCryptoPrice(symbol: string): Promise<ApiResponse<AssetData>> {
    const normalizedSymbol = normalizeCryptoSymbol(symbol);
    return apiClient<AssetData>(`${ENDPOINTS.CRYPTO}?symbol=${normalizedSymbol}`);
}

/**
 * Kripto para ara
 */
export async function searchCrypto(query: string): Promise<ApiResponse<AssetData[]>> {
    return apiClient<AssetData[]>(`${ENDPOINTS.SEARCH.CRYPTO}?q=${encodeURIComponent(query)}`);
}
