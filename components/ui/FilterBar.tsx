// components/ui/FilterBar.tsx
// Varlık türü filtreleme çubuğu

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { AssetType } from '../../types/asset';

type FilterType = 'all' | AssetType;

interface FilterOption {
    key: FilterType;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
}

const FILTER_OPTIONS: FilterOption[] = [
    { key: 'all', label: 'Tümü', icon: 'apps' },
    { key: 'crypto', label: 'Kripto', icon: 'logo-bitcoin' },
    { key: 'stock', label: 'Hisse', icon: 'trending-up' },
    { key: 'fund', label: 'Fon', icon: 'briefcase' },
    { key: 'currency', label: 'Döviz', icon: 'cash' },
    { key: 'commodity', label: 'Altın', icon: 'diamond' },
];

interface FilterBarProps {
    activeFilter: FilterType;
    onFilterChange: (filter: FilterType) => void;
    assetCounts?: Record<FilterType, number>;
    isDark?: boolean;
}

export function FilterBar({
    activeFilter,
    onFilterChange,
    assetCounts,
    isDark = false,
}: FilterBarProps) {
    const renderItem = ({ item }: { item: FilterOption }) => {
        const isActive = activeFilter === item.key;
        const count = assetCounts?.[item.key] ?? 0;

        // Eğer "Tümü" değilse ve sayı 0 ise, gösterme
        if (item.key !== 'all' && count === 0 && assetCounts) {
            return null;
        }

        return (
            <TouchableOpacity
                style={[
                    styles.filterButton,
                    isActive && styles.filterButtonActive,
                    isDark && !isActive && styles.filterButtonDark,
                ]}
                onPress={() => onFilterChange(item.key)}
                activeOpacity={0.7}
            >
                <Ionicons
                    name={item.icon}
                    size={16}
                    color={isActive ? '#FFFFFF' : isDark ? '#9CA3AF' : '#6B7280'}
                />
                <Text
                    style={[
                        styles.filterText,
                        isActive && styles.filterTextActive,
                        isDark && !isActive && styles.filterTextDark,
                    ]}
                >
                    {item.label}
                </Text>
                {count > 0 && (
                    <View style={[styles.badge, isActive && styles.badgeActive]}>
                        <Text style={[styles.badgeText, isActive && styles.badgeTextActive]}>
                            {count}
                        </Text>
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <View style={[styles.container, isDark && styles.containerDark]}>
            <FlatList
                horizontal
                data={FILTER_OPTIONS}
                keyExtractor={(item) => item.key}
                renderItem={renderItem}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#F9FAFB',
        paddingVertical: 8,
    },
    containerDark: {
        backgroundColor: '#111827',
    },
    listContent: {
        paddingHorizontal: 16,
        gap: 8,
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        gap: 6,
    },
    filterButtonActive: {
        backgroundColor: '#6366F1',
        borderColor: '#6366F1',
    },
    filterButtonDark: {
        backgroundColor: '#1F2937',
        borderColor: '#374151',
    },
    filterText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#6B7280',
    },
    filterTextActive: {
        color: '#FFFFFF',
    },
    filterTextDark: {
        color: '#9CA3AF',
    },
    badge: {
        backgroundColor: '#E5E7EB',
        borderRadius: 10,
        paddingHorizontal: 6,
        paddingVertical: 2,
        minWidth: 20,
        alignItems: 'center',
    },
    badgeActive: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#6B7280',
    },
    badgeTextActive: {
        color: '#FFFFFF',
    },
});

export type { FilterType };
