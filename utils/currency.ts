// utils/currency.ts
// Para birimi dönüşüm ve formatlama

import { DisplayCurrency, ExchangeRates } from '../types/settings';

/**
 * Para birimi sembolleri
 */
export const CURRENCY_SYMBOLS: Record<DisplayCurrency, string> = {
    TRY: '₺',
    USD: '$',
    EUR: '€',
};

/**
 * Fiyatı hedef para birimine dönüştür
 */
export function convertCurrency(
    amount: number,
    fromCurrency: 'USD' | 'TRY' | 'EUR',
    toCurrency: DisplayCurrency,
    rates: ExchangeRates
): number {
    if (fromCurrency === toCurrency) {
        return amount;
    }

    // TRY'den diğer para birimlerine
    if (fromCurrency === 'TRY') {
        if (toCurrency === 'USD') return amount / rates.USDTRY;
        if (toCurrency === 'EUR') return amount / rates.EURTRY;
    }

    // USD'den diğer para birimlerine
    if (fromCurrency === 'USD') {
        if (toCurrency === 'TRY') return amount * rates.USDTRY;
        if (toCurrency === 'EUR') return amount / rates.EURUSD;
    }

    // EUR'dan diğer para birimlerine
    if (fromCurrency === 'EUR') {
        if (toCurrency === 'TRY') return amount * rates.EURTRY;
        if (toCurrency === 'USD') return amount * rates.EURUSD;
    }

    return amount;
}

/**
 * Çok düşük fiyatlar için gereken ondalık basamak sayısını hesapla
 * Örnek: 0.00000747 için 8 basamak gerekir (ilk anlamlı rakamdan 3 basamak sonra)
 */
function getSmartDecimalPlaces(amount: number): number {
    if (amount === 0) return 2;
    if (amount >= 1) return 2; // 1 ve üstü için 2 basamak yeterli
    
    // Çok küçük sayılar için ilk anlamlı rakamı bul
    const absAmount = Math.abs(amount);
    const log = Math.floor(Math.log10(absAmount));
    
    // İlk anlamlı rakamdan sonra 2-3 basamak göster
    // Örnek: 0.00000747 -> log = -6 -> 8 basamak (6 + 2)
    const decimalPlaces = Math.abs(log) + 2;
    
    // Maksimum 10 basamak ile sınırla
    return Math.min(decimalPlaces, 10);
}

/**
 * Fiyatı formatla
 * Düşük fiyatlı varlıklar (SHIB gibi) için akıllı formatlama yapar
 */
export function formatPrice(
    amount: number,
    currency: DisplayCurrency,
    options: { maximumFractionDigits?: number; minimumFractionDigits?: number; smartDecimals?: boolean } = {}
): string {
    const { smartDecimals = true } = options;
    
    let maxDecimals = options.maximumFractionDigits ?? 2;
    let minDecimals = options.minimumFractionDigits ?? 2;
    
    // Akıllı ondalık basamak hesaplama (çok düşük fiyatlar için)
    if (smartDecimals && amount > 0 && amount < 1) {
        const smartDecimalPlaces = getSmartDecimalPlaces(amount);
        maxDecimals = Math.max(maxDecimals, smartDecimalPlaces);
        minDecimals = Math.min(minDecimals, smartDecimalPlaces);
    }

    const formatted = new Intl.NumberFormat('tr-TR', {
        minimumFractionDigits: minDecimals,
        maximumFractionDigits: maxDecimals,
    }).format(amount);

    return `${CURRENCY_SYMBOLS[currency]}${formatted}`;
}

/**
 * Büyük sayıları kısalt (1.5M, 2.3B gibi)
 */
export function formatCompactPrice(amount: number, currency: DisplayCurrency): string {
    const symbol = CURRENCY_SYMBOLS[currency];

    if (amount >= 1_000_000_000) {
        return `${symbol}${(amount / 1_000_000_000).toFixed(1)}B`;
    }
    if (amount >= 1_000_000) {
        return `${symbol}${(amount / 1_000_000).toFixed(1)}M`;
    }
    if (amount >= 1_000) {
        return `${symbol}${(amount / 1_000).toFixed(1)}K`;
    }

    return formatPrice(amount, currency);
}
