// components/ui/Badge.tsx
// Küçük etiket bileşeni (varlık tipleri için)

import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AssetType } from '../../types/asset';

interface BadgeProps {
    type: AssetType;
    style?: ViewStyle;
}

const BADGE_CONFIG: Record<AssetType, { label: string; bg: string; text: string }> = {
    crypto: { label: 'Kripto', bg: '#FEF3C7', text: '#D97706' },
    stock: { label: 'Hisse', bg: '#DBEAFE', text: '#2563EB' },
    fund: { label: 'Fon', bg: '#D1FAE5', text: '#059669' },
    currency: { label: 'Döviz', bg: '#E0E7FF', text: '#4F46E5' },
    commodity: { label: 'Emtia', bg: '#FEE2E2', text: '#DC2626' },
};

export function Badge({ type, style }: BadgeProps) {
    const config = BADGE_CONFIG[type];

    return (
        <View style={[styles.badge, { backgroundColor: config.bg }, style]}>
            <Text style={[styles.text, { color: config.text }]}>{config.label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    text: {
        fontSize: 12,
        fontWeight: '600',
    },
});

export default Badge;
