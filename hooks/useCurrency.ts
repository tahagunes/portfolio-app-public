// hooks/useCurrency.ts
// Para birimi dönüşüm ve formatlama hook'u

import { useCallback, useEffect, useState } from 'react';
import { CACHE_DURATION } from '../constants/api';
import { fetchCurrencyRate } from '../services/api/fetchers/currencyFetcher';
import { asyncStorageAdapter } from '../services/storage';
import { DisplayCurrency, ExchangeRates } from '../types/settings';
import { convertCurrency, formatPrice } from '../utils/currency';

interface UseCurrencyReturn {
    rates: ExchangeRates | null;
    isLoading: boolean;
    error: string | null;
    convertTo: (amount: number, fromCurrency: 'USD' | 'TRY' | 'EUR', toCurrency: DisplayCurrency) => number;
    formatWithCurrency: (amount: number, currency: DisplayCurrency) => string;
    refreshRates: () => Promise<void>;
}

/**
 * Para birimi dönüşüm ve formatlama hook'u
 */
export function useCurrency(): UseCurrencyReturn {
    const [rates, setRates] = useState<ExchangeRates | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // İlk yüklemede kurları getir
    useEffect(() => {
        loadRates();
    }, []);

    const loadRates = async () => {
        try {
            setIsLoading(true);
            setError(null);

            // Önce cache'den oku
            const cachedRates = await asyncStorageAdapter.getExchangeRates();

            // Cache hala geçerli mi kontrol et
            if (cachedRates) {
                const cacheAge = Date.now() - new Date(cachedRates.updatedAt).getTime();
                if (cacheAge < CACHE_DURATION.EXCHANGE_RATES) {
                    setRates(cachedRates);
                    setIsLoading(false);
                    return;
                }
                // Cache geçersiz ama veriye sahibiz, gösterelim
                setRates(cachedRates);
            }

            // API'den yeni kurları çek
            await fetchAndSaveRates();
        } catch (err) {
            setError('Döviz kurları yüklenemedi');
            console.error('Error loading rates:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchAndSaveRates = async () => {
        try {
            // Paralel isteklerle kurları çek
            const [usdResponse, eurResponse] = await Promise.all([
                fetchCurrencyRate('USD', 'TRY'),
                fetchCurrencyRate('EUR', 'TRY'),
            ]);

            if (usdResponse.success && eurResponse.success) {
                const usdTry = usdResponse.data?.[0]?.price ?? 0;
                const eurTry = eurResponse.data?.[0]?.price ?? 0;
                const eurUsd = usdTry > 0 ? eurTry / usdTry : 0;

                const newRates: ExchangeRates = {
                    USDTRY: usdTry,
                    EURTRY: eurTry,
                    EURUSD: eurUsd,
                    updatedAt: new Date().toISOString(),
                };

                await asyncStorageAdapter.saveExchangeRates(newRates);
                setRates(newRates);
                setError(null);
            } else {
                throw new Error('API response failed');
            }
        } catch (err) {
            // Hata durumunda cache'deki veriyi koru
            console.error('Error fetching rates:', err);
            if (!rates) {
                setError('Döviz kurları alınamadı');
            }
        }
    };

    /**
     * Para birimi dönüşümü
     */
    const convertTo = useCallback(
        (amount: number, fromCurrency: 'USD' | 'TRY' | 'EUR', toCurrency: DisplayCurrency): number => {
            if (!rates) return amount;
            return convertCurrency(amount, fromCurrency, toCurrency, rates);
        },
        [rates]
    );

    /**
     * Formatlı fiyat
     */
    const formatWithCurrency = useCallback(
        (amount: number, currency: DisplayCurrency): string => {
            return formatPrice(amount, currency);
        },
        []
    );

    /**
     * Kurları yenile
     */
    const refreshRates = useCallback(async () => {
        await fetchAndSaveRates();
    }, []);

    return {
        rates,
        isLoading,
        error,
        convertTo,
        formatWithCurrency,
        refreshRates,
    };
}

export default useCurrency;
