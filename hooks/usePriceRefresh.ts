// hooks/usePriceRefresh.ts
// Otomatik fiyat güncelleme hook'u

import { useCallback, useEffect, useRef } from 'react';
import { APP_CONFIG } from '../constants/config';
import { fetchBatchPrices } from '../services/api/batch';
import { Asset } from '../types/asset';
import { useAppState } from './useAppState';

interface UsePriceRefreshOptions {
    assets: Asset[];
    onPricesUpdated: (priceMap: Map<string, number>) => void;
    onError?: (error: string) => void;
    enabled?: boolean;
}

/**
 * Otomatik fiyat güncelleme hook'u
 * - App foreground'dayken belirli aralıklarla fiyatları günceller
 * - App background'a geçince durur
 * - App tekrar foreground'a gelince hemen günceller
 */
export function usePriceRefresh({
    assets,
    onPricesUpdated,
    onError,
    enabled = true,
}: UsePriceRefreshOptions) {
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const lastRefreshRef = useRef<number>(0);

    /**
     * Fiyatları API'den çek ve güncelle
     */
    const refreshPrices = useCallback(async () => {
        if (assets.length === 0) return;

        try {
            const response = await fetchBatchPrices(assets);

            if (response.success && response.data) {
                const priceMap = new Map<string, number>();
                response.data.forEach((item) => {
                    if (item.price !== null) {
                        priceMap.set(item.symbol, item.price);
                    }
                });

                if (priceMap.size > 0) {
                    onPricesUpdated(priceMap);
                    lastRefreshRef.current = Date.now();
                }
            } else {
                onError?.('Fiyatlar güncellenemedi');
            }
        } catch (err) {
            console.error('Error refreshing prices:', err);
            onError?.('Fiyatlar güncellenemedi');
        }
    }, [assets, onPricesUpdated, onError]);

    /**
     * Interval'ı başlat
     */
    const startInterval = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        intervalRef.current = setInterval(() => {
            refreshPrices();
        }, APP_CONFIG.AUTO_REFRESH_INTERVAL);
    }, [refreshPrices]);

    /**
     * Interval'ı durdur
     */
    const stopInterval = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    // App state değişimlerini dinle
    useAppState({
        onForeground: () => {
            if (enabled && assets.length > 0) {
                // Foreground'a gelince hemen güncelle
                refreshPrices();
                startInterval();
            }
        },
        onBackground: () => {
            stopInterval();
        },
    });

    // İlk yükleme ve assets değiştiğinde
    useEffect(() => {
        if (enabled && assets.length > 0) {
            refreshPrices();
            startInterval();
        }

        return () => {
            stopInterval();
        };
    }, [enabled, assets.length]);

    return {
        refreshPrices,
        lastRefresh: lastRefreshRef.current,
    };
}

export default usePriceRefresh;
