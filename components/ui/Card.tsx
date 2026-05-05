// components/ui/Card.tsx
// Kart bileşeni

import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

interface CardProps {
    children: ReactNode;
    style?: ViewStyle;
    variant?: 'default' | 'elevated' | 'outlined';
    isDark?: boolean;
}

export function Card({ children, style, variant = 'default', isDark = false }: CardProps) {
    return (
        <View style={[
            styles.base,
            styles[variant],
            isDark && styles.dark,
            isDark && variant === 'outlined' && styles.darkOutlined,
            style
        ]}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    base: {
        borderRadius: 16,
        padding: 16,
    },
    default: {
        backgroundColor: '#FFFFFF',
    },
    elevated: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    outlined: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    dark: {
        backgroundColor: '#1F2937',
    },
    darkOutlined: {
        borderColor: '#374151',
    },
});

export default Card;
