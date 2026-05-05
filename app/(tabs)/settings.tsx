// app/(tabs)/settings.tsx
// Settings Page - Ayarlar sayfası

import { Card } from "@/components/ui/Card";
import { APP_CONFIG } from "@/constants/config";
import { useTheme, useToast } from "@/context";
import { useAssets } from "@/hooks/useAssets";
import { useSettings } from "@/hooks/useSettings";
import { exportBackupFile, importBackupFile, updateLastBackupTime } from "@/services/backup";
import { DisplayCurrency, ThemeMode } from "@/types/settings";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Haptics from "expo-haptics";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function SettingsScreen() {
    const { theme, setTheme, isDark } = useTheme();
    const { settings, updateDisplayCurrency, refreshSettings } = useSettings();
    const { assets, clearAllAssets, refreshAssets } = useAssets();
    const { showToast } = useToast();
    const [isExporting, setIsExporting] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [isClearing, setIsClearing] = useState(false);

    // TODO: Şimdilik sadece TRY destekleniyor, ileride diğer para birimleri eklenecek
    const currencies: { value: DisplayCurrency; label: string; symbol: string }[] = [
        { value: "TRY", label: "Türk Lirası", symbol: "₺" },
        // { value: "USD", label: "Amerikan Doları", symbol: "$" },
        // { value: "EUR", label: "Euro", symbol: "€" },
    ];

    const themes: { value: ThemeMode; label: string; icon: string }[] = [
        { value: "light", label: "Açık", icon: "sunny" },
        { value: "dark", label: "Koyu", icon: "moon" },
        { value: "system", label: "Sistem", icon: "phone-portrait" },
    ];

    // Tema değiştir
    const handleThemeChange = async (newTheme: ThemeMode) => {
        await setTheme(newTheme);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    // Portföy kaydet/paylaş
    const handleExportBackup = async () => {
        setIsExporting(true);
        try {
            const { content, fileName } = await exportBackupFile();
            
            // Geçici dosya oluştur
            const fileUri = FileSystem.cacheDirectory + fileName;
            await FileSystem.writeAsStringAsync(fileUri, content);
            
            // Paylaşım kontrolü
            const isAvailable = await Sharing.isAvailableAsync();
            if (!isAvailable) {
                showToast("Paylaşım bu cihazda desteklenmiyor", "error");
                return;
            }
            
            // Dosyayı paylaş - kullanıcı kaydederse veya iptal ederse bilemiyoruz
            // Bu yüzden sadece paylaşım dialogu açıyoruz, sonuç bildirimi göstermiyoruz
            await Sharing.shareAsync(fileUri, {
                mimeType: "application/octet-stream",
                dialogTitle: "Portföy Yedeğini Kaydet",
                UTI: "public.data",
            });
            
            // Not: expo-sharing sonuç döndürmediği için kullanıcının 
            // gerçekten kaydedip kaydetmediğini bilemiyoruz
        } catch (error) {
            showToast("Yedekleme başarısız", "error");
        } finally {
            setIsExporting(false);
        }
    };

    // Tüm verileri sil
    const handleClearData = () => {
        if (isClearing) return;
        
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        Alert.alert(
            "Verileri Sil",
            `${assets.length} varlık silinecek. Bu işlem geri alınamaz. Emin misiniz?`,
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Sil",
                    style: "destructive",
                    onPress: async () => {
                        setIsClearing(true);
                        try {
                            await clearAllAssets();
                            await refreshAssets();
                            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                            showToast("Tüm veriler silindi", "info");
                        } catch (error) {
                            showToast("Silme işlemi başarısız", "error");
                        } finally {
                            setIsClearing(false);
                        }
                    },
                },
            ]
        );
    };

    // Dosyadan içe aktar
    const handleImportBackup = async () => {
        if (isImporting) return;
        
        try {
            // Dosya seç
            const result = await DocumentPicker.getDocumentAsync({
                type: "*/*",
                copyToCacheDirectory: true,
            });
            
            if (result.canceled || !result.assets || result.assets.length === 0) {
                return; // Kullanıcı iptal etti
            }
            
            const file = result.assets[0];
            
            // .pbak uzantısı kontrolü
            if (!file.name.endsWith('.pbak')) {
                showToast("Geçersiz dosya formatı. .pbak dosyası seçin.", "error");
                return;
            }
            
            // Onay al
            Alert.alert(
                "Yedeği Geri Yükle",
                "Seçilen yedek dosyası mevcut verilerin üzerine yazılacak. Devam etmek istiyor musunuz?",
                [
                    { text: "İptal", style: "cancel" },
                    {
                        text: "Geri Yükle",
                        onPress: async () => {
                            setIsImporting(true);
                            try {
                                // Dosya içeriğini oku
                                const fileContent = await FileSystem.readAsStringAsync(file.uri);
                                
                                await importBackupFile(fileContent);
                                await refreshAssets();
                                await refreshSettings();
                                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                                showToast("Yedek başarıyla geri yüklendi", "success");
                            } catch (error) {
                                const errorMessage = error instanceof Error ? error.message : "İçe aktarma başarısız";
                                showToast(errorMessage, "error");
                            } finally {
                                setIsImporting(false);
                            }
                        },
                    },
                ]
            );
        } catch (error) {
            showToast("Dosya seçilemedi", "error");
        }
    };

    return (
        <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
            <ScrollView contentContainerStyle={styles.content}>
                {/* Currency Section */}
                <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
                    Para Birimi
                </Text>
                <Card style={styles.card} isDark={isDark}>
                    {currencies.map((currency, index) => (
                        <TouchableOpacity
                            key={currency.value}
                            style={[
                                styles.option,
                                index < currencies.length - 1 && styles.optionBorder,
                                index < currencies.length - 1 && isDark && styles.optionBorderDark,
                            ]}
                            onPress={() => updateDisplayCurrency(currency.value)}
                        >
                            <View style={styles.optionLeft}>
                                <Text style={styles.currencySymbol}>{currency.symbol}</Text>
                                <Text style={[styles.optionLabel, isDark && styles.textLight]}>
                                    {currency.label}
                                </Text>
                            </View>
                            <View style={styles.checkmarkContainer}>
                                {settings.displayCurrency === currency.value && (
                                    <Ionicons name="checkmark-circle" size={24} color="#6366F1" />
                                )}
                            </View>
                        </TouchableOpacity>
                    ))}
                </Card>

                {/* Theme Section */}
                <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
                    Tema
                </Text>
                <Card style={styles.card} isDark={isDark}>
                    {themes.map((themeOption, index) => (
                        <TouchableOpacity
                            key={themeOption.value}
                            style={[
                                styles.option,
                                index < themes.length - 1 && styles.optionBorder,
                                index < themes.length - 1 && isDark && styles.optionBorderDark,
                            ]}
                            onPress={() => handleThemeChange(themeOption.value)}
                        >
                            <View style={styles.optionLeft}>
                                <Ionicons
                                    name={themeOption.icon as any}
                                    size={20}
                                    color={isDark ? "#9CA3AF" : "#6B7280"}
                                    style={styles.themeIcon}
                                />
                                <Text style={[styles.optionLabel, isDark && styles.textLight]}>
                                    {themeOption.label}
                                </Text>
                            </View>
                            <View style={styles.checkmarkContainer}>
                                {theme === themeOption.value && (
                                    <Ionicons name="checkmark-circle" size={24} color="#6366F1" />
                                )}
                            </View>
                        </TouchableOpacity>
                    ))}
                </Card>

                {/* Backup Section */}
                <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
                    Yedekleme
                </Text>
                <Card style={styles.card} isDark={isDark}>
                    <View style={[styles.backupInfo, isDark && styles.backupInfoDark]}>
                        <Text style={[styles.backupLabel, isDark && styles.textMuted]}>
                            Son Yedekleme
                        </Text>
                        <Text style={[styles.backupValue, isDark && styles.textLight]}>
                            {settings.lastBackup
                                ? new Date(settings.lastBackup).toLocaleDateString("tr-TR", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })
                                : "Henüz yedeklenmedi"}
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.backupButton}
                        onPress={handleExportBackup}
                        disabled={isExporting}
                    >
                        {isExporting ? (
                            <ActivityIndicator size="small" color="#6366F1" />
                        ) : (
                            <Ionicons name="save-outline" size={20} color="#6366F1" />
                        )}
                        <Text style={styles.backupButtonText}>
                            {isExporting ? "Hazırlanıyor..." : "Portföyü Kaydet / Paylaş"}
                        </Text>
                    </TouchableOpacity>
                    <View style={[styles.buttonDivider, isDark && styles.buttonDividerDark]} />
                    <TouchableOpacity
                        style={styles.backupButton}
                        onPress={handleImportBackup}
                        disabled={isImporting}
                    >
                        {isImporting ? (
                            <ActivityIndicator size="small" color="#6366F1" />
                        ) : (
                            <Ionicons name="folder-open-outline" size={20} color="#6366F1" />
                        )}
                        <Text style={styles.backupButtonText}>
                            {isImporting ? "Geri Yükleniyor..." : "Yedekten Geri Yükle"}
                        </Text>
                    </TouchableOpacity>
                </Card>

                {/* Danger Zone */}
                <Text style={[styles.sectionTitle, { color: "#EF4444" }]}>
                    Tehlikeli Bölge
                </Text>
                <Card style={styles.card} isDark={isDark}>
                    <TouchableOpacity
                        style={[styles.backupButton, styles.dangerButton]}
                        onPress={handleClearData}
                    >
                        <Ionicons name="trash-outline" size={20} color="#EF4444" />
                        <Text style={styles.dangerButtonText}>Tüm Verileri Sil</Text>
                    </TouchableOpacity>
                </Card>

                {/* About Section */}
                <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
                    Hakkında
                </Text>
                <Card style={styles.card} isDark={isDark}>
                    <View style={styles.aboutRow}>
                        <Text style={[styles.aboutLabel, isDark && styles.textMuted]}>
                            Versiyon
                        </Text>
                        <Text style={[styles.aboutValue, isDark && styles.textLight]}>
                            {APP_CONFIG.VERSION}
                        </Text>
                    </View>
                </Card>
            </ScrollView>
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
    content: {
        padding: 16,
        paddingBottom: 32,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: "600",
        color: "#6B7280",
        marginBottom: 8,
        marginTop: 16,
        marginLeft: 4,
    },
    textLight: {
        color: "#F3F4F6",
    },
    textMuted: {
        color: "#9CA3AF",
    },
    card: {
        padding: 0,
        overflow: "hidden",
    },
    option: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
    },
    optionBorder: {
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
    },
    optionBorderDark: {
        borderBottomColor: "#374151",
    },
    optionLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    optionLabel: {
        fontSize: 16,
        color: "#1F2937",
    },
    currencySymbol: {
        fontSize: 18,
        fontWeight: "600",
        color: "#6366F1",
        width: 30,
    },
    themeIcon: {
        width: 30,
    },
    checkmarkContainer: {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    backupInfo: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
    },
    backupInfoDark: {
        borderBottomColor: "#374151",
    },
    backupLabel: {
        fontSize: 12,
        color: "#6B7280",
        marginBottom: 4,
    },
    backupValue: {
        fontSize: 16,
        color: "#1F2937",
        fontWeight: "500",
    },
    backupButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
    },
    buttonDivider: {
        height: 1,
        backgroundColor: "#E5E7EB",
        marginHorizontal: 16,
    },
    buttonDividerDark: {
        backgroundColor: "#374151",
    },
    backupButtonText: {
        fontSize: 16,
        color: "#6366F1",
        fontWeight: "500",
        marginLeft: 8,
    },
    restoreButton: {
        borderBottomWidth: 0,
    },
    restoreButtonText: {
        fontSize: 16,
        color: "#6B7280",
        fontWeight: "500",
        marginLeft: 8,
    },
    dangerButton: {
        borderBottomWidth: 0,
    },
    dangerButtonText: {
        fontSize: 16,
        color: "#EF4444",
        fontWeight: "500",
        marginLeft: 8,
    },
    aboutRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
    },
    aboutLabel: {
        fontSize: 16,
        color: "#6B7280",
    },
    aboutValue: {
        fontSize: 16,
        color: "#1F2937",
    },
});
