// hooks/useSettings.ts
// Uygulama ayarları yönetimi

import { useCallback, useEffect, useState } from 'react';
import { APP_CONFIG } from '../constants/config';
import { asyncStorageAdapter } from '../services/storage';
import { DisplayCurrency, Settings, ThemeMode } from '../types/settings';

interface UseSettingsReturn {
    settings: Settings;
    isLoading: boolean;
    updateDisplayCurrency: (currency: DisplayCurrency) => Promise<void>;
    updateTheme: (theme: ThemeMode) => Promise<void>;
    updateSettings: (updates: Partial<Settings>) => Promise<void>;
    refreshSettings: () => Promise<void>;
}

/**
 * Uygulama ayarları hook'u
 */
export function useSettings(): UseSettingsReturn {
    const [settings, setSettings] = useState<Settings>(APP_CONFIG.DEFAULT_SETTINGS);
    const [isLoading, setIsLoading] = useState(true);

    // İlk yüklemede ayarları getir
    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            setIsLoading(true);
            const storedSettings = await asyncStorageAdapter.getSettings();
            if (storedSettings) {
                setSettings(storedSettings);
            } else {
                // İlk açılışta default ayarları kaydet
                await asyncStorageAdapter.saveSettings(APP_CONFIG.DEFAULT_SETTINGS);
            }
        } catch (err) {
            console.error('Error loading settings:', err);
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Para birimi güncelle
     */
    const updateDisplayCurrency = useCallback(async (currency: DisplayCurrency) => {
        try {
            const updatedSettings: Settings = { ...settings, displayCurrency: currency };
            await asyncStorageAdapter.saveSettings(updatedSettings);
            setSettings(updatedSettings);
        } catch (err) {
            console.error('Error updating currency:', err);
            throw err;
        }
    }, [settings]);

    /**
     * Tema güncelle
     */
    const updateTheme = useCallback(async (theme: ThemeMode) => {
        try {
            const updatedSettings: Settings = { ...settings, theme };
            await asyncStorageAdapter.saveSettings(updatedSettings);
            setSettings(updatedSettings);
        } catch (err) {
            console.error('Error updating theme:', err);
            throw err;
        }
    }, [settings]);

    /**
     * Genel ayar güncelleme
     */
    const updateSettings = useCallback(async (updates: Partial<Settings>) => {
        try {
            const updatedSettings: Settings = { ...settings, ...updates };
            await asyncStorageAdapter.saveSettings(updatedSettings);
            setSettings(updatedSettings);
        } catch (err) {
            console.error('Error updating settings:', err);
            throw err;
        }
    }, [settings]);

    /**
     * Ayarları yeniden yükle
     */
    const refreshSettings = useCallback(async () => {
        await loadSettings();
    }, []);

    return {
        settings,
        isLoading,
        updateDisplayCurrency,
        updateTheme,
        updateSettings,
        refreshSettings,
    };
}

export default useSettings;
