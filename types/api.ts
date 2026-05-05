// types/api.ts
// API response ve data tipleri

import { AssetType } from './asset';

export interface ApiResponse<T> {
    success: boolean;
    data: T[] | null;
    count: number;
    error: string | null;
    errorCode: string; // "00" = başarılı, "01"-"99" = hata
    message: string | null;
    timestamp: string; // ISO 8601
}

export interface AssetData {
    symbol: string;
    name: string;
    price: number | null; // Arama sonuçlarında null olabilir
    source: string;
    type: AssetType;
}

// API Error Codes
export const API_ERROR_CODES = {
    SUCCESS: '00',
    METHOD_NOT_ALLOWED: '01',
    MISSING_PARAMETER: '02',
    INVALID_CHARACTER: '03',
    INVALID_API_RESPONSE: '04',
    RATE_LIMIT_EXCEEDED: '05',
    SYMBOL_NOT_FOUND: '10',
    PRICE_NOT_FOUND: '11',
    CODE_NOT_FOUND: '12',
    CURRENCY_NOT_FOUND: '13',
    FUND_NOT_FOUND: '14',
    DATA_FETCH_ERROR: '20',
    SEARCH_ERROR: '21',
} as const;

export type ApiErrorCode = typeof API_ERROR_CODES[keyof typeof API_ERROR_CODES];
