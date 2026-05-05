// components/common/Toast.tsx
// Bildirim toast bileşeni

import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, ViewStyle } from 'react-native';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
    message: string;
    type?: ToastType;
    visible: boolean;
    onHide?: () => void;
    duration?: number;
    style?: ViewStyle;
}

const TOAST_CONFIG: Record<ToastType, { bg: string; icon: string }> = {
    success: { bg: '#10B981', icon: 'checkmark-circle' },
    error: { bg: '#EF4444', icon: 'close-circle' },
    warning: { bg: '#F59E0B', icon: 'warning' },
    info: { bg: '#6366F1', icon: 'information-circle' },
};

export function Toast({
    message,
    type = 'info',
    visible,
    onHide,
    duration = 3000,
    style,
}: ToastProps) {
    const translateY = useRef(new Animated.Value(-100)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(translateY, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();

            const timer = setTimeout(() => {
                hideToast();
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [visible]);

    const hideToast = () => {
        Animated.parallel([
            Animated.timing(translateY, {
                toValue: -100,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start(() => {
            onHide?.();
        });
    };

    if (!visible) return null;

    const config = TOAST_CONFIG[type];

    return (
        <Animated.View
            style={[
                styles.container,
                { backgroundColor: config.bg, transform: [{ translateY }], opacity },
                style,
            ]}
        >
            <Ionicons name={config.icon as any} size={20} color="#FFFFFF" />
            <Text style={styles.message}>{message}</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 50,
        left: 16,
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
        zIndex: 1000,
    },
    message: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 10,
        flex: 1,
    },
});

export default Toast;
