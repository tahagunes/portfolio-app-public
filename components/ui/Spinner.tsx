// components/ui/Spinner.tsx
// Yükleme göstergesi

import React from 'react';
import { ActivityIndicator, StyleSheet, View, ViewStyle } from 'react-native';

interface SpinnerProps {
    size?: 'small' | 'large';
    color?: string;
    style?: ViewStyle;
    fullScreen?: boolean;
}

export function Spinner({
    size = 'large',
    color = '#6366F1',
    style,
    fullScreen = false,
}: SpinnerProps) {
    if (fullScreen) {
        return (
            <View style={styles.fullScreen}>
                <ActivityIndicator size={size} color={color} />
            </View>
        );
    }

    return (
        <View style={[styles.container, style]}>
            <ActivityIndicator size={size} color={color} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fullScreen: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F9FAFB',
    },
});

export default Spinner;
