// services/storage/adapter.ts
// Storage adapter interface - gelecekte MMKV veya SQLite'a geçiş için

import { Asset } from '../../types/asset';
import { ExchangeRates, Settings } from '../../types/settings';

/**
 * Storage Adapter Interface
 * Farklı storage implementasyonları için ortak arayüz
 */
export interface StorageAdapter {
    // Asset işlemleri
    getAssets(): Promise<Asset[]>;
    saveAssets(assets: Asset[]): Promise<void>;

    // Settings işlemleri
    getSettings(): Promise<Settings | null>;
    saveSettings(settings: Settings): Promise<void>;

    // Exchange rates işlemleri
    getExchangeRates(): Promise<ExchangeRates | null>;
    saveExchangeRates(rates: ExchangeRates): Promise<void>;

    // Genel işlemler
    clear(): Promise<void>;
}
