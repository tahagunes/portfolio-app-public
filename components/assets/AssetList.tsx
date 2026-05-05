// components/assets/AssetList.tsx
// Varlık listesi bileşeni (swipe actions ile)

import * as Haptics from 'expo-haptics';
import React, { useCallback } from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Asset } from '../../types/asset';
import { DisplayCurrency, ExchangeRates } from '../../types/settings';
import { convertCurrency } from '../../utils/currency';
import { EmptyState } from '../common/EmptyState';
import { SkeletonList } from '../ui/Skeleton';
import { SwipeableAssetCard } from './SwipeableAssetCard';

interface AssetListProps {
    assets: Asset[];
    displayCurrency: DisplayCurrency;
    exchangeRates: ExchangeRates | null;
    isLoading?: boolean;
    isRefreshing?: boolean;
    isDark?: boolean;
    onRefresh?: () => void;
    onAssetPress?: (asset: Asset) => void;
    onAssetDelete?: (asset: Asset) => void;
    staleAssetIds?: Set<string>;
}

export function AssetList({
    assets,
    displayCurrency,
    exchangeRates,
    isLoading = false,
    isRefreshing = false,
    isDark = false,
    onRefresh,
    onAssetPress,
    onAssetDelete,
    staleAssetIds = new Set(),
}: AssetListProps) {
    // Fiyatı display currency'ye çevir
    const getConvertedPrice = useCallback(
        (asset: Asset): number => {
            const price = asset.currentPrice ?? asset.lastPrice;
            if (!exchangeRates) return price;
            return convertCurrency(price, asset.originalCurrency, displayCurrency, exchangeRates);
        },
        [displayCurrency, exchangeRates]
    );

    // Silme onayı
    const handleDeleteConfirm = useCallback(
        (asset: Asset) => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert(
                'Varlığı Sil',
                `${asset.name} (${asset.symbol}) silinecek. Emin misiniz?`,
                [
                    { text: 'İptal', style: 'cancel' },
                    {
                        text: 'Sil',
                        style: 'destructive',
                        onPress: () => {
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            onAssetDelete?.(asset);
                        },
                    },
                ]
            );
        },
        [onAssetDelete]
    );

    // Refresh control
    const handleRefresh = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onRefresh?.();
    }, [onRefresh]);

    // Loading state
    if (isLoading) {
        return (
            <View style={styles.container}>
                <SkeletonList count={4} />
            </View>
        );
    }

    // Empty state
    if (assets.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <EmptyState
                    title="Henüz varlık yok"
                    description="Portföyünüze varlık eklemek için + butonuna tıklayın"
                    icon="📊"
                />
            </View>
        );
    }

    const renderItem = ({ item }: { item: Asset }) => (
        <SwipeableAssetCard
            asset={item}
            displayCurrency={displayCurrency}
            convertedPrice={getConvertedPrice(item)}
            exchangeRates={exchangeRates}
            isStale={staleAssetIds.has(item.id)}
            isDark={isDark}
            onPress={() => onAssetPress?.(item)}
            onDelete={() => handleDeleteConfirm(item)}
        />
    );

    return (
        <GestureHandlerRootView style={styles.gestureContainer}>
            <FlatList
                data={assets}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    onRefresh ? (
                        <RefreshControl
                            refreshing={isRefreshing}
                            onRefresh={handleRefresh}
                            tintColor="#6366F1"
                            colors={['#6366F1']}
                        />
                    ) : undefined
                }
            />
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
    },
    gestureContainer: {
        flex: 1,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 100,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
});

export default AssetList;
