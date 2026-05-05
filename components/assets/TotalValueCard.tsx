// components/assets/TotalValueCard.tsx
// Toplam portföy değeri kartı

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { DisplayCurrency } from '../../types/settings';
import { formatPrice } from '../../utils/currency';
import { Card } from '../ui/Card';

interface TotalValueCardProps {
    totalValue: number;
    displayCurrency: DisplayCurrency;
    previousValue?: number;
    assetCount: number;
    lastUpdated?: string;
    isLoading?: boolean;
}

export function TotalValueCard({
    totalValue,
    displayCurrency,
    previousValue,
    assetCount,
    lastUpdated,
    isLoading = false,
}: TotalValueCardProps) {
    const animatedValue = useRef(new Animated.Value(0)).current;

    // Değer değiştiğinde animasyon
    useEffect(() => {
        Animated.sequence([
            Animated.timing(animatedValue, {
                toValue: 1,
                duration: 150,
                useNativeDriver: true,
            }),
            Animated.timing(animatedValue, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            }),
        ]).start();
    }, [totalValue]);

    // Değişim hesapla
    const change = previousValue ? totalValue - previousValue : 0;
    const changePercentage = previousValue && previousValue > 0
        ? ((totalValue - previousValue) / previousValue) * 100
        : 0;

    const isPositive = change >= 0;
    const changeColor = isPositive ? '#10B981' : '#EF4444';

    const scale = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.02],
    });

    // Son güncelleme formatla
    const formatLastUpdated = () => {
        if (!lastUpdated) return '';
        const date = new Date(lastUpdated);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Az önce güncellendi';
        if (diffMins < 60) return `${diffMins} dk önce güncellendi`;
        return `${Math.floor(diffMins / 60)} saat önce güncellendi`;
    };

    return (
        <Card style={styles.card} variant="elevated">
            <View style={styles.header}>
                <Text style={styles.label}>Toplam Portföy Değeri</Text>
                <Text style={styles.assetCount}>{assetCount} varlık</Text>
            </View>

            <Animated.View style={{ transform: [{ scale }] }}>
                <Text style={styles.value}>
                    {isLoading ? '---' : formatPrice(totalValue, displayCurrency)}
                </Text>
            </Animated.View>

            {previousValue !== undefined && previousValue > 0 && !isLoading && (
                <View style={styles.changeContainer}>
                    <Text style={[styles.changeAmount, { color: changeColor }]}>
                        {isPositive ? '+' : ''}{formatPrice(change, displayCurrency)}
                    </Text>
                    <Text style={[styles.changePercentage, { color: changeColor }]}>
                        ({isPositive ? '+' : ''}{changePercentage.toFixed(2)}%)
                    </Text>
                </View>
            )}

            {lastUpdated && (
                <Text style={styles.lastUpdated}>{formatLastUpdated()}</Text>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 8,
        backgroundColor: '#6366F1',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    label: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        fontWeight: '500',
    },
    assetCount: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
    },
    value: {
        fontSize: 36,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 8,
    },
    changeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    changeAmount: {
        fontSize: 16,
        fontWeight: '600',
        marginRight: 8,
    },
    changePercentage: {
        fontSize: 14,
        fontWeight: '500',
    },
    lastUpdated: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
    },
});

export default TotalValueCard;
