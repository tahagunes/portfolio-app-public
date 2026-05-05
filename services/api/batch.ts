// services/api/batch.ts
// Toplu fiyat güncelleme

import { ENDPOINTS } from '../../constants/api';
import { ApiResponse, AssetData } from '../../types/api';
import { Asset, AssetType } from '../../types/asset';
import { apiClient } from './client';

/**
 * Batch API için asset formatı oluştur
 * Format: TYPE:SYMBOL,TYPE:SYMBOL,...
 */
function formatBatchAssets(assets: Asset[]): string {
    return assets
        .map((asset) => {
            const typeMap: Record<AssetType, string> = {
                crypto: 'crypto',
                stock: 'stock',
                fund: 'fund',
                currency: 'currency',
                commodity: 'commodity',
            };
            return `${typeMap[asset.type]}:${asset.symbol}`;
        })
        .join(',');
}

/**
 * Toplu fiyat güncelleme
 */
export async function fetchBatchPrices(assets: Asset[]): Promise<ApiResponse<AssetData>> {
    if (assets.length === 0) {
        return {
            success: true,
            data: [],
            count: 0,
            error: null,
            errorCode: '00',
            message: null,
            timestamp: new Date().toISOString(),
        };
    }

    const assetsParam = formatBatchAssets(assets);
    return apiClient<AssetData>(`${ENDPOINTS.BATCH}?assets=${encodeURIComponent(assetsParam)}`);
}
