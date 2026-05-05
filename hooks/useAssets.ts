// hooks/useAssets.ts
// Asset CRUD operasyonları

import { useCallback, useEffect, useState } from 'react';
import { asyncStorageAdapter } from '../services/storage';
import { Asset } from '../types/asset';
import { calculateWeightedAverage } from '../utils/calculations';

// UUID benzeri ID oluştur
function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

interface UseAssetsReturn {
    assets: Asset[];
    isLoading: boolean;
    error: string | null;
    addAsset: (asset: Omit<Asset, 'id' | 'updatedAt'>) => Promise<void>;
    updateAsset: (id: string, updates: Partial<Asset>) => Promise<void>;
    deleteAsset: (id: string) => Promise<void>;
    updatePrices: (priceMap: Map<string, number>) => Promise<void>;
    refreshAssets: () => Promise<void>;
    clearAllAssets: () => Promise<void>;
}

/**
 * Asset yönetimi için ana hook
 * CRUD operasyonları ve fiyat güncellemeleri
 */
export function useAssets(): UseAssetsReturn {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // İlk yüklemede asset'leri getir
    useEffect(() => {
        loadAssets();
    }, []);

    const loadAssets = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const storedAssets = await asyncStorageAdapter.getAssets();
            setAssets(storedAssets);
        } catch (err) {
            setError('Varlıklar yüklenemedi');
            console.error('Error loading assets:', err);
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Yeni varlık ekle
     * Eğer aynı symbol+type varsa, miktarı artır ve maliyeti yeniden hesapla
     */
    const addAsset = useCallback(async (newAssetData: Omit<Asset, 'id' | 'updatedAt'>) => {
        try {
            setError(null);
            const currentAssets = await asyncStorageAdapter.getAssets();

            // Aynı symbol ve type'a sahip varlık var mı kontrol et
            const existingIndex = currentAssets.findIndex(
                (a) => a.symbol === newAssetData.symbol && a.type === newAssetData.type
            );

            let updatedAssets: Asset[];

            if (existingIndex !== -1) {
                // Mevcut varlığı güncelle (miktar artır, maliyet hesapla)
                const existing = currentAssets[existingIndex];
                const newCostBasis = calculateWeightedAverage(
                    existing.amount,
                    existing.costBasis ?? existing.lastPrice,
                    newAssetData.amount,
                    newAssetData.costBasis ?? newAssetData.lastPrice
                );

                const updatedAsset: Asset = {
                    ...existing,
                    amount: existing.amount + newAssetData.amount,
                    costBasis: newCostBasis,
                    lastPrice: newAssetData.lastPrice,
                    currentPrice: newAssetData.currentPrice,
                    updatedAt: new Date().toISOString(),
                };

                updatedAssets = [...currentAssets];
                updatedAssets[existingIndex] = updatedAsset;
            } else {
                // Yeni varlık oluştur
                const newAsset: Asset = {
                    ...newAssetData,
                    id: generateId(),
                    updatedAt: new Date().toISOString(),
                };
                updatedAssets = [...currentAssets, newAsset];
            }

            await asyncStorageAdapter.saveAssets(updatedAssets);
            setAssets(updatedAssets);
        } catch (err) {
            setError('Varlık eklenemedi');
            console.error('Error adding asset:', err);
            throw err;
        }
    }, []);

    /**
     * Varlığı güncelle
     */
    const updateAsset = useCallback(async (id: string, updates: Partial<Asset>) => {
        try {
            setError(null);
            const currentAssets = await asyncStorageAdapter.getAssets();
            const index = currentAssets.findIndex((a) => a.id === id);

            if (index === -1) {
                throw new Error('Varlık bulunamadı');
            }

            const updatedAsset: Asset = {
                ...currentAssets[index],
                ...updates,
                updatedAt: new Date().toISOString(),
            };

            const updatedAssets = [...currentAssets];
            updatedAssets[index] = updatedAsset;

            await asyncStorageAdapter.saveAssets(updatedAssets);
            setAssets(updatedAssets);
        } catch (err) {
            setError('Varlık güncellenemedi');
            console.error('Error updating asset:', err);
            throw err;
        }
    }, []);

    /**
     * Varlığı sil
     */
    const deleteAsset = useCallback(async (id: string) => {
        try {
            setError(null);
            const currentAssets = await asyncStorageAdapter.getAssets();
            const updatedAssets = currentAssets.filter((a) => a.id !== id);

            await asyncStorageAdapter.saveAssets(updatedAssets);
            setAssets(updatedAssets);
        } catch (err) {
            setError('Varlık silinemedi');
            console.error('Error deleting asset:', err);
            throw err;
        }
    }, []);

    /**
     * Fiyatları toplu güncelle
     * API'den gelen fiyatları asset'lere uygula
     */
    const updatePrices = useCallback(async (priceMap: Map<string, number>) => {
        try {
            const currentAssets = await asyncStorageAdapter.getAssets();
            const updatedAssets = currentAssets.map((asset) => {
                const newPrice = priceMap.get(asset.symbol);
                if (newPrice !== undefined) {
                    return {
                        ...asset,
                        currentPrice: newPrice,
                        lastPrice: newPrice, // Son başarılı fiyatı kaydet
                        updatedAt: new Date().toISOString(),
                    };
                }
                return asset;
            });

            await asyncStorageAdapter.saveAssets(updatedAssets);
            setAssets(updatedAssets);
        } catch (err) {
            console.error('Error updating prices:', err);
            // Fiyat güncellemesi başarısız olursa hata fırlatma, sadece logla
        }
    }, []);

    /**
     * Asset'leri yeniden yükle
     */
    const refreshAssets = useCallback(async () => {
        await loadAssets();
    }, []);

    /**
     * Tüm varlıkları sil
     */
    const clearAllAssets = useCallback(async () => {
        try {
            setError(null);
            await asyncStorageAdapter.saveAssets([]);
            setAssets([]);
        } catch (err) {
            setError('Varlıklar silinemedi');
            console.error('Error clearing assets:', err);
            throw err;
        }
    }, []);

    return {
        assets,
        isLoading,
        error,
        addAsset,
        updateAsset,
        deleteAsset,
        updatePrices,
        refreshAssets,
        clearAllAssets,
    };
}

export default useAssets;
