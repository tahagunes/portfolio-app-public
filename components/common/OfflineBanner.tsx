// components/common/OfflineBanner.tsx
// Çevrimdışı uyarı banner'ı

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface OfflineBannerProps {
    visible: boolean;
}

export function OfflineBanner({ visible }: OfflineBannerProps) {
    if (!visible) return null;

    return (
        <View style={styles.container}>
            <Ionicons name="cloud-offline" size={16} color="#FFFFFF" />
            <Text style={styles.text}>
                Çevrimdışı - Son kaydedilen fiyatlar gösteriliyor
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#F59E0B',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    text: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '500',
        marginLeft: 8,
    },
});

export default OfflineBanner;
