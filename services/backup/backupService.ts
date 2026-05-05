// services/backup/backupService.ts
// Yedekleme servisi - Obfuscated backup with checksum

import { APP_CONFIG } from "../../constants/config";
import { BackupData } from "../../types/settings";
import { asyncStorageAdapter } from "../storage";

// Basit checksum fonksiyonu
function generateChecksum(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
        const char = data.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(8, '0');
}

// Basit obfuscation - string'i hex encode yap
function obfuscate(str: string): string {
    let hex = '';
    for (let i = 0; i < str.length; i++) {
        hex += str.charCodeAt(i).toString(16).padStart(4, '0');
    }
    return hex;
}

// Deobfuscate - hex'den string'e çevir
function deobfuscate(hex: string): string {
    let str = '';
    for (let i = 0; i < hex.length; i += 4) {
        const charCode = parseInt(hex.substring(i, i + 4), 16);
        str += String.fromCharCode(charCode);
    }
    return str;
}

/**
 * Backup dosya adı oluştur
 */
export function generateBackupFileName(): string {
    const timestamp = new Date().toISOString()
        .replace(/[:.]/g, '-')
        .replace('T', '_')
        .slice(0, 19);
    return `portfolio-backup-${timestamp}.pbak`;
}

/**
 * Yedekleme verisi oluştur
 */
export async function createBackupData(): Promise<BackupData> {
    const assets = await asyncStorageAdapter.getAssets();
    const settings = await asyncStorageAdapter.getSettings();

    return {
        version: APP_CONFIG.VERSION,
        lastSync: new Date().toISOString(),
        assets,
        settings: settings || APP_CONFIG.DEFAULT_SETTINGS,
    };
}

/**
 * Yedekten geri yükle
 */
export async function restoreFromBackup(backupData: BackupData): Promise<void> {
    // Versiyon kontrolü
    if (!backupData.version) {
        throw new Error("Geçersiz yedek formatı");
    }

    // Assets'leri kaydet
    if (backupData.assets && Array.isArray(backupData.assets)) {
        await asyncStorageAdapter.saveAssets(backupData.assets);
    }

    // Settings'i kaydet
    if (backupData.settings) {
        await asyncStorageAdapter.saveSettings(backupData.settings);
    }
}

/**
 * Yedekleme zamanını güncelle
 */
export async function updateLastBackupTime(): Promise<void> {
    const settings = await asyncStorageAdapter.getSettings();
    if (settings) {
        await asyncStorageAdapter.saveSettings({
            ...settings,
            lastBackup: new Date().toISOString(),
        });
    }
}

/**
 * Encoded backup dosyası oluştur (Obfuscated + Checksum)
 */
export async function exportBackupFile(): Promise<{ content: string; fileName: string }> {
    const backupData = await createBackupData();
    const jsonString = JSON.stringify(backupData);
    const checksum = generateChecksum(jsonString);
    
    // Format: CHECKSUM|OBFUSCATED_DATA
    const obfuscatedData = obfuscate(jsonString);
    const content = `${checksum}|${obfuscatedData}`;
    
    return {
        content,
        fileName: generateBackupFileName(),
    };
}

/**
 * Encoded backup dosyasından import et
 */
export async function importBackupFile(encodedContent: string): Promise<void> {
    try {
        // Whitespace temizle
        encodedContent = encodedContent.trim();
        
        // Format: CHECKSUM|OBFUSCATED_DATA
        const separatorIndex = encodedContent.indexOf('|');
        if (separatorIndex === -1) {
            throw new Error("Geçersiz dosya formatı");
        }
        
        const checksum = encodedContent.substring(0, separatorIndex);
        const obfuscatedData = encodedContent.substring(separatorIndex + 1);
        
        if (!checksum || !obfuscatedData) {
            throw new Error("Geçersiz dosya formatı");
        }
        
        // Deobfuscate
        const jsonString = deobfuscate(obfuscatedData);
        
        // Checksum doğrula
        const calculatedChecksum = generateChecksum(jsonString);
        if (checksum !== calculatedChecksum) {
            throw new Error("Dosya bozulmuş veya değiştirilmiş");
        }
        
        // JSON parse
        const backupData: BackupData = JSON.parse(jsonString);
        
        // Geri yükle
        await restoreFromBackup(backupData);
        await updateLastBackupTime();
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        }
        throw new Error("Geçersiz yedek dosyası");
    }
}

// Legacy JSON fonksiyonları (geriye uyumluluk için)
export async function exportAsJSON(): Promise<string> {
    const backupData = await createBackupData();
    return JSON.stringify(backupData, null, 2);
}

export async function importFromJSON(jsonString: string): Promise<void> {
    try {
        const backupData: BackupData = JSON.parse(jsonString);
        await restoreFromBackup(backupData);
        await updateLastBackupTime();
    } catch (error) {
        throw new Error("Geçersiz JSON formatı");
    }
}

// Placeholder fonksiyonlar - iCloud/Google Drive entegrasyonu için
export async function backupToCloud(): Promise<boolean> {
    await updateLastBackupTime();
    return true;
}

export async function restoreFromCloud(): Promise<BackupData | null> {
    return null;
}

export async function checkCloudBackupAvailable(): Promise<boolean> {
    return false;
}
