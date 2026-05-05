// components/common/StaleIndicator.tsx
// Eski fiyat uyarı göstergesi

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

interface StaleIndicatorProps {
    style?: ViewStyle;
    showText?: boolean;
}

export function StaleIndicator({ style, showText = false }: StaleIndicatorProps) {
    return (
        <View style={[styles.container, style]}>
            <Ionicons name="warning" size={14} color="#F59E0B" />
            {showText && <Text style={styles.text}>Eski fiyat</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 6,
    },
    text: {
        fontSize: 12,
        color: '#F59E0B',
        marginLeft: 4,
    },
});

export default StaleIndicator;
