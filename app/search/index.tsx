// app/search/index.tsx
// Asset Selection (Search) Page - Varlık arama ve seçim sayfası

import { useTheme } from "@/context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

// Components
import { EmptyState } from "@/components/common/EmptyState";
import { SkeletonList } from "@/components/ui/Skeleton";

// Hooks
import { useDebounce } from "@/hooks/useDebounce";

// API
import {
    fetchPopularCrypto,
    fetchPopularCurrencies,
    fetchPopularFunds,
    fetchPopularGold,
    fetchPopularStocks,
    searchCrypto,
    searchCurrency,
    searchFund,
    searchGold,
    searchStock,
} from "@/services/api/fetchers";

// Types
import { AssetData } from "@/types/api";

type TabType = "crypto" | "stock" | "fund" | "currency" | "commodity";

interface TabConfig {
    key: TabType;
    label: string;
    icon: string;
}

const TABS: TabConfig[] = [
    { key: "crypto", label: "Kripto", icon: "logo-bitcoin" },
    { key: "stock", label: "Hisse", icon: "trending-up" },
    { key: "fund", label: "Fon", icon: "briefcase" },
    { key: "currency", label: "Döviz", icon: "cash" },
    { key: "commodity", label: "Altın", icon: "diamond" },
];

export default function SearchScreen() {
    const router = useRouter();
    const { isDark } = useTheme();

    // State
    const [activeTab, setActiveTab] = useState<TabType>("crypto");
    const [searchQuery, setSearchQuery] = useState("");
    const [results, setResults] = useState<AssetData[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isShowingDefault, setIsShowingDefault] = useState(false); // Default data gösterildi mi?

    // Debounced search query
    const debouncedQuery = useDebounce(searchQuery, 400);

    // Varsayılan liste yükle
    const loadDefaultList = useCallback(async (type: TabType) => {
        setIsLoading(true);
        setError(null);

        try {
            let response;
            switch (type) {
                case "crypto":
                    response = await fetchPopularCrypto();
                    break;
                case "stock":
                    response = await fetchPopularStocks();
                    break;
                case "fund":
                    response = await fetchPopularFunds();
                    break;
                case "currency":
                    response = await fetchPopularCurrencies();
                    break;
                case "commodity":
                    response = await fetchPopularGold();
                    break;
            }


            if (response && response.success && response.data) {
                setResults(response.data);
                setIsShowingDefault(true); // Default data yüklendi
            } else {
                setResults([]);
            }
        } catch (err) {
            console.error("Error loading default list:", err);
            setResults([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // İlk yüklemede, tab değiştiğinde veya arama 2 karakterin altına düştüğünde varsayılan listeyi yükle
    React.useEffect(() => {
        // 2 karakterden az ve henüz default data gösterilmemişse yükle
        if (debouncedQuery.length < 2 && !isShowingDefault) {
            loadDefaultList(activeTab);
        }
    }, [activeTab, debouncedQuery, loadDefaultList, isShowingDefault]);

    // Arama fonksiyonu
    const performSearch = useCallback(async (query: string, type: TabType) => {
        if (query.length < 2) {
            // 2 karakterden az ise arama yapma (default liste useEffect'te yükleniyor)
            return;
        }

        setIsLoading(true);
        setError(null);
        setIsShowingDefault(false); // Arama yapılıyor, artık default değil;

        try {
            let response;
            switch (type) {
                case "crypto":
                    response = await searchCrypto(query);
                    break;
                case "stock":
                    response = await searchStock(query);
                    break;
                case "fund":
                    response = await searchFund(query);
                    break;
                case "currency":
                    response = await searchCurrency(query);
                    break;
                case "commodity":
                    response = await searchGold(query);
                    break;
            }

            if (response.success && response.data) {
                setResults(response.data);
            } else {
                setResults([]);
                if (response.errorCode !== "00") {
                    setError(response.message || "Arama başarısız");
                }
            }
        } catch (err) {
            setError("Arama sırasında hata oluştu");
            setResults([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Debounced query değiştiğinde ara
    React.useEffect(() => {
        if (debouncedQuery.length >= 2) {
            performSearch(debouncedQuery, activeTab);
        }
    }, [debouncedQuery, activeTab, performSearch]);

    // Tab değiştiğinde
    const handleTabChange = useCallback((tab: TabType) => {
        setActiveTab(tab);
        setSearchQuery("");
        setError(null);
        setIsShowingDefault(false); // Yeni tab için default data yüklenecek
        // Yeni tab için varsayılan listeyi yükle
        loadDefaultList(tab);
    }, [loadDefaultList]);

    // Varlık seçildiğinde
    const handleAssetSelect = useCallback(
        (asset: AssetData) => {
            // Amount entry modal'a yönlendir
            router.push({
                pathname: "/modal",
                params: {
                    symbol: asset.symbol,
                    name: asset.name,
                    type: asset.type,
                    price: asset.price?.toString() || "0",
                },
            });
        },
        [router]
    );

    // Search input
    const renderSearchInput = () => (
        <View style={[styles.searchContainer, isDark && styles.searchContainerDark]}>
            <Ionicons
                name="search"
                size={20}
                color={isDark ? "#9CA3AF" : "#6B7280"}
                style={styles.searchIcon}
            />
            <TextInput
                style={[styles.searchInput, isDark && styles.searchInputDark]}
                placeholder={`${TABS.find((t) => t.key === activeTab)?.label} ara...`}
                placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
            />
            {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                    <Ionicons
                        name="close-circle"
                        size={20}
                        color={isDark ? "#6B7280" : "#9CA3AF"}
                    />
                </TouchableOpacity>
            )}
        </View>
    );

    // Tabs
    const renderTabs = () => (
        <View style={styles.tabsContainer}>
            <FlatList
                horizontal
                data={TABS}
                keyExtractor={(item) => item.key}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tabsList}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[
                            styles.tab,
                            activeTab === item.key && styles.tabActive,
                        ]}
                        onPress={() => handleTabChange(item.key)}
                    >
                        <Ionicons
                            name={item.icon as any}
                            size={18}
                            color={activeTab === item.key ? "#FFFFFF" : "#6B7280"}
                        />
                        <Text
                            style={[
                                styles.tabText,
                                activeTab === item.key && styles.tabTextActive,
                            ]}
                        >
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                )}
            />
        </View>
    );

    // Result item
    const renderResultItem = ({ item }: { item: AssetData }) => (
        <TouchableOpacity
            style={[styles.resultItem, isDark && styles.resultItemDark]}
            onPress={() => handleAssetSelect(item)}
        >
            <View style={styles.resultInfo}>
                <Text style={[styles.resultSymbol, isDark && styles.textLight]}>
                    {item.symbol}
                </Text>
                <Text
                    style={[styles.resultName, isDark && styles.textMuted]}
                    numberOfLines={1}
                >
                    {item.name}
                </Text>
            </View>
            <Ionicons
                name="add-circle"
                size={28}
                color="#6366F1"
            />
        </TouchableOpacity>
    );

    // Content
    const renderContent = () => {
        if (isLoading) {
            return <SkeletonList count={5} />;
        }

        if (error) {
            return (
                <EmptyState
                    title="Hata"
                    description={error}
                    icon="⚠️"
                />
            );
        }

        // Sonuçlar varsa göster (varsayılan liste veya arama sonuçları)
        if (results.length > 0) {
            return (
                <FlatList
                    data={results}
                    keyExtractor={(item, index) => `${item.type}-${item.symbol}-${index}`}
                    renderItem={renderResultItem}
                    contentContainerStyle={styles.resultsList}
                    showsVerticalScrollIndicator={false}
                />
            );
        }

        // Arama yapılmış ama sonuç yok
        if (searchQuery.length >= 2) {
            return (
                <EmptyState
                    title="Sonuç bulunamadı"
                    description={`"${searchQuery}" için sonuç bulunamadı`}
                    icon="📭"
                />
            );
        }

        // Varsayılan liste yüklenemedi
        return (
            <EmptyState
                title="Yükleniyor..."
                description="Varlıklar yükleniyor"
                icon="⏳"
            />
        );
    };

    return (
        <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                {renderTabs()}
                {renderSearchInput()}
                <View style={styles.content}>{renderContent()}</View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F9FAFB",
    },
    containerDark: {
        backgroundColor: "#111827",
    },
    keyboardView: {
        flex: 1,
    },
    tabsContainer: {
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
    },
    tabsList: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    tab: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: "#E5E7EB",
        marginRight: 8,
    },
    tabActive: {
        backgroundColor: "#6366F1",
    },
    tabText: {
        fontSize: 14,
        fontWeight: "500",
        color: "#6B7280",
        marginLeft: 6,
    },
    tabTextActive: {
        color: "#FFFFFF",
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        marginHorizontal: 16,
        marginVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    searchContainerDark: {
        backgroundColor: "#1F2937",
        borderColor: "#374151",
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
        color: "#1F2937",
    },
    searchInputDark: {
        color: "#F3F4F6",
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    resultsList: {
        paddingBottom: 24,
    },
    resultItem: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
    },
    resultItemDark: {
        backgroundColor: "#1F2937",
    },
    resultInfo: {
        flex: 1,
        marginRight: 16,
    },
    resultSymbol: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1F2937",
    },
    resultName: {
        fontSize: 14,
        color: "#6B7280",
        marginTop: 2,
    },
    textLight: {
        color: "#F3F4F6",
    },
    textMuted: {
        color: "#9CA3AF",
    },
});
