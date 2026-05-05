// components/assets/AssetCard.tsx
// Varlık kartı bileşeni

import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Asset } from '../../types/asset';
import { DisplayCurrency, ExchangeRates } from '../../types/settings';
import { calculateProfitLoss } from '../../utils/calculations';
import { displayCryptoSymbol } from '../../utils/crypto';
import { convertCurrency, formatPrice } from '../../utils/currency';
import { StaleIndicator } from '../common/StaleIndicator';
import { Badge } from '../ui/Badge';

interface AssetCardProps {
    asset: Asset;
    displayCurrency: DisplayCurrency;
    convertedPrice: number;
    exchangeRates?: ExchangeRates | null;
    isStale?: boolean;
    isDark?: boolean;
    onPress?: () => void;
    onLongPress?: () => void;
}

export function AssetCard({
    asset,
    displayCurrency,
    convertedPrice,
    exchangeRates,
    isStale = false,
    isDark = false,
    onPress,
    onLongPress,
}: AssetCardProps) {
    const currentPrice = asset.currentPrice ?? asset.lastPrice;
    const totalValue = asset.amount * convertedPrice;

    // costBasis'i display currency'ye çevir (kar/zarar hesabı için)
    const convertedCostBasis = asset.costBasis && exchangeRates
        ? convertCurrency(asset.costBasis, asset.originalCurrency, displayCurrency, exchangeRates)
        : asset.costBasis;

    // Kar/Zarar hesapla (costBasis varsa)
    const profitLoss = convertedCostBasis
        ? calculateProfitLoss(totalValue, convertedCostBasis * asset.amount)
        : null;

    // Görüntülenecek sembol (kripto için USDT'yi kaldır)
    const displaySymbol = asset.type === 'crypto'
        ? displayCryptoSymbol(asset.symbol)
        : asset.symbol;

    // Değişim rengi
    const changeColor = profitLoss
        ? profitLoss.percentage >= 0
            ? '#10B981'
            : '#EF4444'
        : '#6B7280';

    return (
        <TouchableOpacity
            style={[styles.container, isDark && styles.containerDark]}
            onPress={onPress}
            onLongPress={onLongPress}
            activeOpacity={0.7}
        >
            <View style={styles.header}>
                <View style={styles.info}>
                    <View style={styles.symbolRow}>
                        <Text style={[styles.symbol, isDark && styles.textLight]}>{displaySymbol}</Text>
                        {isStale && <StaleIndicator />}
                    </View>
                    <Text style={[styles.name, isDark && styles.textMuted]} numberOfLines={1}>
                        {asset.name}
                    </Text>
                </View>
                <Badge type={asset.type} />
            </View>

            <View style={styles.footer}>
                <View>
                    <Text style={[styles.amount, isDark && styles.textLight]}>
                        {asset.amount.toLocaleString('tr-TR', { maximumFractionDigits: 8 })} adet
                    </Text>
                    <Text style={[styles.price, isDark && styles.textMuted]}>
                        Birim: {formatPrice(convertedPrice, displayCurrency)}
                    </Text>
                </View>

                <View style={styles.valueContainer}>
                    <Text style={[styles.totalValue, isDark && styles.textLight]}>
                        {formatPrice(totalValue, displayCurrency)}
                    </Text>
                    {profitLoss && (
                        <Text style={[styles.change, { color: changeColor }]}>
                            {profitLoss.percentage >= 0 ? '+' : ''}
                            {profitLoss.percentage.toFixed(2)}%
                        </Text>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    containerDark: {
        backgroundColor: '#1F2937',
    },
    textLight: {
        color: '#F3F4F6',
    },
    textMuted: {
        color: '#9CA3AF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    info: {
        flex: 1,
        marginRight: 12,
    },
    symbolRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    symbol: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
    },
    name: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 2,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    amount: {
        fontSize: 14,
        color: '#374151',
        fontWeight: '500',
    },
    price: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 2,
    },
    valueContainer: {
        alignItems: 'flex-end',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
    },
    change: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 2,
    },
});

export default AssetCard;
