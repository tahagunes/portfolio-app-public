// app/(tabs)/index.tsx
// Dashboard (Home) Page - Ana portföy sayfası

import { useTheme } from "@/context";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { SafeAreaView, StatusBar, StyleSheet, View } from "react-native";

// Components
import { AssetList } from "@/components/assets/AssetList";
import { TotalValueCard } from "@/components/assets/TotalValueCard";
import { OfflineBanner } from "@/components/common/OfflineBanner";
import { Toast } from "@/components/common/Toast";
import { FAB } from "@/components/ui/FAB";
import { FilterBar, FilterType } from "@/components/ui/FilterBar";

// Hooks
import { useAssets } from "@/hooks/useAssets";
import { useCurrency } from "@/hooks/useCurrency";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { usePriceRefresh } from "@/hooks/usePriceRefresh";
import { useSettings } from "@/hooks/useSettings";

// Utils
import { Asset } from "@/types/asset";
import { convertCurrency } from "@/utils/currency";

export default function DashboardScreen() {
  const router = useRouter();
  const { isDark } = useTheme();

  // Hooks
  const {
    assets,
    isLoading: isAssetsLoading,
    deleteAsset,
    updatePrices,
    refreshAssets,
  } = useAssets();

  const { settings } = useSettings();
  const { rates, isLoading: isRatesLoading, refreshRates } = useCurrency();
  const { isConnected, isInternetReachable } = useNetworkStatus();

  // State
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: "success" | "error" | "warning" | "info";
  }>({
    visible: false,
    message: "",
    type: "info",
  });
  const [staleAssetIds, setStaleAssetIds] = useState<Set<string>>(new Set());

  // Offline durumu
  const isOffline = !isConnected || isInternetReachable === false;

  // Sayfa focus olduğunda assets'i yenile (diğer sayfada değişiklik yapılmış olabilir)
  useFocusEffect(
    useCallback(() => {
      refreshAssets();
    }, [refreshAssets])
  );

  // Offline durumu değiştiğinde toast göster
  useEffect(() => {
    if (isOffline && assets.length > 0) {
      showToast("Çevrimdışı - Son kaydedilen fiyatlar gösteriliyor", "warning");
      setStaleAssetIds(new Set(assets.map((a) => a.id)));
    } else if (!isOffline && staleAssetIds.size > 0) {
      // Tekrar çevrimiçi olunca fiyatları güncelle
      handleRefresh();
    }
  }, [isOffline]);

  // Otomatik fiyat güncelleme (sadece online iken)
  usePriceRefresh({
    assets,
    onPricesUpdated: (priceMap) => {
      updatePrices(priceMap);
      setStaleAssetIds(new Set()); // Başarılı güncelleme, stale durumunu temizle
    },
    onError: (error) => {
      // Hata durumunda tüm asset'leri stale olarak işaretle
      setStaleAssetIds(new Set(assets.map((a) => a.id)));
      showToast(error, "warning");
    },
    enabled: assets.length > 0 && !isOffline,
  });

  // Toplam değer hesapla
  const totalValue = useMemo(() => {
    if (!rates) return 0;

    return assets.reduce((total, asset) => {
      const price = asset.currentPrice ?? asset.lastPrice;
      const convertedPrice = convertCurrency(
        price,
        asset.originalCurrency,
        settings.displayCurrency,
        rates
      );
      return total + asset.amount * convertedPrice;
    }, 0);
  }, [assets, rates, settings.displayCurrency]);

  // Filtrelenmiş varlıklar
  const filteredAssets = useMemo(() => {
    if (activeFilter === "all") return assets;
    return assets.filter((asset) => asset.type === activeFilter);
  }, [assets, activeFilter]);

  // Varlık türü sayıları
  const assetCounts = useMemo(() => {
    const counts: Record<FilterType, number> = {
      all: assets.length,
      crypto: 0,
      stock: 0,
      fund: 0,
      currency: 0,
      commodity: 0,
    };
    assets.forEach((asset) => {
      if (asset.type in counts) {
        counts[asset.type as keyof typeof counts]++;
      }
    });
    return counts;
  }, [assets]);

  // Son güncelleme zamanı
  const lastUpdated = useMemo(() => {
    if (assets.length === 0) return undefined;
    const dates = assets.map((a) => new Date(a.updatedAt).getTime());
    return new Date(Math.max(...dates)).toISOString();
  }, [assets]);

  // Toast göster
  const showToast = useCallback(
    (message: string, type: "success" | "error" | "warning" | "info") => {
      setToast({ visible: true, message, type });
    },
    []
  );

  // Pull to refresh
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([refreshAssets(), refreshRates()]);
    } catch (error) {
      showToast("Yenileme başarısız", "error");
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshAssets, refreshRates, showToast]);

  // Varlık silme
  const handleDeleteAsset = useCallback(
    async (asset: Asset) => {
      try {
        await deleteAsset(asset.id);
        showToast(`${asset.name} silindi`, "success");
      } catch (error) {
        showToast("Silme başarısız", "error");
      }
    },
    [deleteAsset, showToast]
  );

  // Varlık düzenleme (modal açma)
  const handleAssetPress = useCallback((asset: Asset) => {
    // TODO: Edit modal açılacak
  }, []);

  // Yeni varlık ekleme
  const handleAddPress = useCallback(() => {
    router.push("/search");
  }, [router]);

  const isLoading = isAssetsLoading || isRatesLoading;

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Offline Banner */}
      <OfflineBanner visible={isOffline} />

      {/* Total Value Card */}
      <TotalValueCard
        totalValue={totalValue}
        displayCurrency={settings.displayCurrency}
        assetCount={assets.length}
        lastUpdated={lastUpdated}
        isLoading={isLoading}
      />

      {/* Filter Bar */}
      {assets.length > 0 && (
        <FilterBar
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          assetCounts={assetCounts}
          isDark={isDark}
        />
      )}

      {/* Asset List */}
      <View style={styles.listContainer}>
        <AssetList
          assets={filteredAssets}
          displayCurrency={settings.displayCurrency}
          exchangeRates={rates}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          isDark={isDark}
          onRefresh={handleRefresh}
          onAssetPress={handleAssetPress}
          onAssetDelete={handleDeleteAsset}
          staleAssetIds={staleAssetIds}
        />
      </View>

      {/* FAB - Add Asset Button */}
      <FAB onPress={handleAddPress} />

      {/* Toast */}
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  containerDark: {
    backgroundColor: "#111827",
  },
  listContainer: {
    flex: 1,
    marginTop: 8,
  },
});
