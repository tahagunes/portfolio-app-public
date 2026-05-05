// types/settings.ts
// Uygulama ayarları tipleri

export type DisplayCurrency = 'TRY' | 'USD' | 'EUR';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Settings {
    displayCurrency: DisplayCurrency;
    theme: ThemeMode;
    lastBackup?: string; // ISO 8601 timestamp
}

export interface ExchangeRates {
    USDTRY: number;
    EURTRY: number;
    EURUSD: number;
    updatedAt: string;
}

// Backup için JSON şeması
export interface BackupData {
    version: string;
    lastSync: string;
    assets: import('./asset').Asset[];
    settings: Settings;
}
