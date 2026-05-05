// utils/calculations.ts
// Portföy hesaplama yardımcı fonksiyonları

/**
 * Ağırlıklı ortalama hesapla
 * Aynı varlık tekrar eklendiğinde maliyet hesabı için kullanılır
 * 
 * Formül: (eski adet × eski maliyet + yeni adet × yeni fiyat) / toplam adet
 */
export function calculateWeightedAverage(
    oldAmount: number,
    oldCost: number,
    newAmount: number,
    newPrice: number
): number {
    const totalAmount = oldAmount + newAmount;
    if (totalAmount === 0) return 0;

    return (oldAmount * oldCost + newAmount * newPrice) / totalAmount;
}

/**
 * Kar/Zarar hesapla
 */
export function calculateProfitLoss(
    currentValue: number,
    costBasis: number
): { amount: number; percentage: number } {
    const amount = currentValue - costBasis;
    const percentage = costBasis > 0 ? (amount / costBasis) * 100 : 0;

    return { amount, percentage };
}

/**
 * Toplam portföy değeri hesapla
 */
export function calculateTotalValue(
    assets: Array<{ amount: number; currentPrice?: number; lastPrice: number }>
): number {
    return assets.reduce((total, asset) => {
        const price = asset.currentPrice ?? asset.lastPrice;
        return total + asset.amount * price;
    }, 0);
}

/**
 * Yüzde değişim hesapla
 */
export function calculatePercentageChange(
    currentPrice: number,
    previousPrice: number
): number {
    if (previousPrice === 0) return 0;
    return ((currentPrice - previousPrice) / previousPrice) * 100;
}
