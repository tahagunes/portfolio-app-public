// utils/turkish.ts
// Türkçe karakter normalizasyonu

/**
 * Türkçe karakterleri ASCII karşılıklarına dönüştür
 * Altın arama API'si Türkçe karakter kabul etmez
 */
export function normalizeTurkish(str: string): string {
    return str
        .replace(/[ğĞ]/g, 'g')
        .replace(/[üÜ]/g, 'u')
        .replace(/[şŞ]/g, 's')
        .replace(/[ıİ]/g, 'i')
        .replace(/[öÖ]/g, 'o')
        .replace(/[çÇ]/g, 'c')
        .toLowerCase();
}
