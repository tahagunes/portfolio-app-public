// services/storage/asyncStorage.ts
// AsyncStorage implementasyonu

import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_CONFIG } from '../../constants/config';
import { Asset } from '../../types/asset';
import { ExchangeRates, Settings } from '../../types/settings';
import { StorageAdapter } from './adapter';

const { STORAGE_KEYS } = APP_CONFIG;

/**
 * AsyncStorage tabanlı storage implementasyonu
 */
export const asyncStorageAdapter: StorageAdapter = {
    // Asset işlemleri
    async getAssets(): Promise<Asset[]> {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.ASSETS);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error reading assets:', error);
            return [];
        }
    },

    async saveAssets(assets: Asset[]): Promise<void> {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.ASSETS, JSON.stringify(assets));
        } catch (error) {
            console.error('Error saving assets:', error);
            throw error;
        }
    },

    // Settings işlemleri
    async getSettings(): Promise<Settings | null> {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading settings:', error);
            return null;
        }
    },

    async saveSettings(settings: Settings): Promise<void> {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
        } catch (error) {
            console.error('Error saving settings:', error);
            throw error;
        }
    },

    // Exchange rates işlemleri
    async getExchangeRates(): Promise<ExchangeRates | null> {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.EXCHANGE_RATES);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading exchange rates:', error);
            return null;
        }
    },

    async saveExchangeRates(rates: ExchangeRates): Promise<void> {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.EXCHANGE_RATES, JSON.stringify(rates));
        } catch (error) {
            console.error('Error saving exchange rates:', error);
            throw error;
        }
    },

    // Tüm verileri temizle
    async clear(): Promise<void> {
        try {
            await AsyncStorage.multiRemove([
                STORAGE_KEYS.ASSETS,
                STORAGE_KEYS.SETTINGS,
                STORAGE_KEYS.EXCHANGE_RATES,
                STORAGE_KEYS.LAST_SYNC,
            ]);
        } catch (error) {
            console.error('Error clearing storage:', error);
            throw error;
        }
    },
};

export default asyncStorageAdapter;
