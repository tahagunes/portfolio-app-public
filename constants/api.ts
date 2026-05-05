// constants/api.ts
// API sabitleri ve endpoint tanımlamaları

export const API_BASE_URL = 'https://portfolio-server-a4j5.vercel.app/api';

// API Endpoints
export const ENDPOINTS = {
    CRYPTO: '/crypto',
    STOCK: '/stock',
    FUND: '/fund',
    CURRENCY: '/currency',
    GOLD: '/gold',
    BATCH: '/batch',
    SEARCH: {
        CRYPTO: '/search/crypto',
        STOCK: '/search/stock',
        FUND: '/search/fund',
        CURRENCY: '/search/currency',
        GOLD: '/search/gold',
    },
} as const;

// API Timeout (ms)
export const API_TIMEOUT = 15000;

// Rate Limiting
export const RATE_LIMIT = {
    MAX_REQUESTS: 30,
    WINDOW_SECONDS: 60,
};

// Cache durations (ms)
export const CACHE_DURATION = {
    EXCHANGE_RATES: 5 * 60 * 1000, // 5 dakika
    ASSET_PRICES: 60 * 1000, // 1 dakika
    SEARCH_RESULTS: 30 * 1000, // 30 saniye
};
