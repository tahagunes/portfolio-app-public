// constants/config.ts
// Uygulama konfigürasyonları

export const APP_CONFIG = {
    // Otomatik fiyat güncelleme aralığı (ms)
    AUTO_REFRESH_INTERVAL: 300 * 1000, // 300 saniye = 5 dakika

    // Debounce süreleri (ms)
    SEARCH_DEBOUNCE: 400,

    // Storage keys
    STORAGE_KEYS: {
        ASSETS: '@vibe_portfolio_assets',
        SETTINGS: '@vibe_portfolio_settings',
        EXCHANGE_RATES: '@vibe_portfolio_exchange_rates',
        LAST_SYNC: '@vibe_portfolio_last_sync',
    },

    // Default settings
    DEFAULT_SETTINGS: {
        displayCurrency: 'TRY' as const,
        theme: 'system' as const,
    },

    // Uygulama versiyonu
    VERSION: '1.0.0',
};

// Popüler varlık listeleri (varsayılan listeler için)
export const POPULAR_ASSETS = {
    CRYPTO: ['BTC', 'ETH', 'BNB', 'XRP', 'ADA', 'SOL', 'DOGE', 'DOT', 'AVAX', 'MATIC'],
    CURRENCY: ['USD', 'EUR', 'GBP'],
    GOLD: ['GA', 'C', 'Y', 'T'], // Gram, Çeyrek, Yarım, Tam
};
