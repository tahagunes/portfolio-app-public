// components/ui/Skeleton.tsx
// Placeholder shimmer efekti

import { useTheme } from "@/context";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    DimensionValue,
    StyleSheet,
    View,
    ViewStyle,
} from "react-native";

interface SkeletonProps {
    width?: DimensionValue;
    height?: number;
    borderRadius?: number;
    style?: ViewStyle;
    isDark?: boolean;
}

export function Skeleton({
    width = "100%",
    height = 20,
    borderRadius = 8,
    style,
    isDark: isDarkProp,
}: SkeletonProps) {
    const { isDark: isDarkContext } = useTheme();
    const isDark = isDarkProp ?? isDarkContext;
    
    const shimmerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmerAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(shimmerAnim, {
                    toValue: 0,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();

        return () => animation.stop();
    }, [shimmerAnim]);

    const opacity = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    return (
        <Animated.View
            style={[
                styles.skeleton,
                isDark && styles.skeletonDark,
                {
                    width: width as DimensionValue,
                    height,
                    borderRadius,
                    opacity,
                },
                style,
            ]}
        />
    );
}

// Önceden tanımlı skeleton varyantları
export function SkeletonCard({ isDark: isDarkProp }: { isDark?: boolean } = {}) {
    const { isDark: isDarkContext } = useTheme();
    const isDark = isDarkProp ?? isDarkContext;
    
    return (
        <View style={[styles.card, isDark && styles.cardDark]}>
            <View style={styles.cardHeader}>
                <Skeleton width={48} height={48} borderRadius={24} isDark={isDark} />
                <View style={styles.cardHeaderText}>
                    <Skeleton width={100} height={16} isDark={isDark} />
                    <Skeleton width={60} height={12} style={{ marginTop: 4 }} isDark={isDark} />
                </View>
            </View>
            <View style={styles.cardFooter}>
                <Skeleton width={80} height={20} isDark={isDark} />
                <Skeleton width={50} height={16} isDark={isDark} />
            </View>
        </View>
    );
}

export function SkeletonList({ count = 3, isDark }: { count?: number; isDark?: boolean }) {
    return (
        <View>
            {Array.from({ length: count }).map((_, index) => (
                <SkeletonCard key={index} isDark={isDark} />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    skeleton: {
        backgroundColor: '#E5E7EB',
    },
    skeletonDark: {
        backgroundColor: '#374151',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
    },
    cardDark: {
        backgroundColor: '#1F2937',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    cardHeaderText: {
        marginLeft: 12,
        flex: 1,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
});

export default Skeleton;
