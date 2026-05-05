// types/asset.ts
// Varlık tipi tanımlamaları

export type AssetType = 'crypto' | 'stock' | 'fund' | 'currency' | 'commodity';

export interface Asset {
    id: string;
    type: AssetType;
    symbol: string;
    name: string;
    amount: number;
    costBasis?: number; // Ortalama alış fiyatı
    originalCurrency: 'USD' | 'TRY' | 'EUR';
    updatedAt: string;
    lastPrice: number; // AsyncStorage'da saklanan son fiyat
    currentPrice?: number; // API'den gelen anlık fiyat
}

export interface AssetWithValue extends Asset {
    currentValue: number;
    profitLoss?: number;
    profitLossPercentage?: number;
}
