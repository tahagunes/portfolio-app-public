// components/assets/SwipeableAssetCard.tsx
// Kaydırılabilir varlık kartı bileşeni (swipe-to-delete)

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useRef } from 'react';
import {
    Animated,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Asset } from '../../types/asset';
import { DisplayCurrency, ExchangeRates } from '../../types/settings';
import { AssetCard } from './AssetCard';

interface SwipeableAssetCardProps {
    asset: Asset;
    displayCurrency: DisplayCurrency;
    convertedPrice: number;
    exchangeRates?: ExchangeRates | null;
    isStale?: boolean;
    isDark?: boolean;
    onPress?: () => void;
    onDelete?: () => void;
}

export function SwipeableAssetCard({
    asset,
    displayCurrency,
    convertedPrice,
    exchangeRates,
    isStale = false,
    isDark = false,
    onPress,
    onDelete,
}: SwipeableAssetCardProps) {
    const swipeableRef = useRef<Swipeable>(null);

    const handleDelete = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        swipeableRef.current?.close();
        onDelete?.();
    };

    // Sağdan sola kaydırınca görünen silme butonu
    const renderRightActions = (
        progress: Animated.AnimatedInterpolation<number>,
        dragX: Animated.AnimatedInterpolation<number>
    ) => {
        const scale = dragX.interpolate({
            inputRange: [-100, 0],
            outputRange: [1, 0.5],
            extrapolate: 'clamp',
        });

        const opacity = dragX.interpolate({
            inputRange: [-100, -50, 0],
            outputRange: [1, 0.8, 0],
            extrapolate: 'clamp',
        });

        return (
            <View style={styles.rightActionContainer}>
                <Animated.View
                    style={[
                        styles.deleteAction,
                        {
                            transform: [{ scale }],
                            opacity,
                        },
                    ]}
                >
                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={handleDelete}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="trash-outline" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                </Animated.View>
            </View>
        );
    };

    const handleSwipeOpen = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    return (
        <Swipeable
            ref={swipeableRef}
            renderRightActions={renderRightActions}
            onSwipeableOpen={handleSwipeOpen}
            rightThreshold={40}
            overshootRight={false}
            friction={2}
        >
            <AssetCard
                asset={asset}
                displayCurrency={displayCurrency}
                convertedPrice={convertedPrice}
                exchangeRates={exchangeRates}
                isStale={isStale}
                isDark={isDark}
                onPress={onPress}
            />
        </Swipeable>
    );
}

const styles = StyleSheet.create({
    rightActionContainer: {
        justifyContent: 'center',
        alignItems: 'flex-end',
        marginVertical: 6,
        marginRight: 16,
    },
    deleteAction: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteButton: {
        backgroundColor: '#EF4444',
        width: 56,
        height: '100%',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 80,
    },
});
