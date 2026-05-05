// utils/crypto.ts
// Kripto para yardımcı fonksiyonları

/**
 * Kripto sembolünü USDT formatına normalize et
 * BTC -> BTCUSDT
 * BTCUSDT -> BTCUSDT
 */
export function normalizeCryptoSymbol(symbol: string): string {
    const upperSymbol = symbol.toUpperCase().trim();
    return upperSymbol.endsWith('USDT') ? upperSymbol : `${upperSymbol}USDT`;
}

/**
 * Kripto sembolünü gösterim için formatla
 * BTCUSDT -> BTC
 */
export function displayCryptoSymbol(symbol: string): string {
    return symbol.toUpperCase().replace(/USDT$/i, '');
}
