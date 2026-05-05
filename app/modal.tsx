// app/modal.tsx
// Amount Entry Modal - Varlık miktarı giriş modalı

import { useTheme } from "@/context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

// Components
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

// Hooks
import { useAssets } from "@/hooks/useAssets";
import { useCurrency } from "@/hooks/useCurrency";
import { useSettings } from "@/hooks/useSettings";

// Utils
import { convertCurrency, formatPrice } from "@/utils/currency";

// Types
import { AssetType } from "@/types/asset";

export default function AmountEntryModal() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    symbol: string;
    name: string;
    type: string;
    price: string;
  }>();
  const { isDark } = useTheme();

  const { addAsset } = useAssets();
  const { settings } = useSettings();
  const { rates } = useCurrency();

  // State
  const [amount, setAmount] = useState("");
  const [costBasis, setCostBasis] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ amount?: string; costBasis?: string }>(
    {}
  );

  const symbol = params.symbol || "";
  const name = params.name || "";
  const type = (params.type as AssetType) || "crypto";
  const currentPrice = parseFloat(params.price || "0");

  // Orijinal para birimini belirle
  // Crypto USD cinsinden geliyor, diğerleri (stock, fund, currency, commodity) TRY cinsinden
  const originalCurrency = useMemo(() => {
    if (type === "crypto") {
      return "USD" as const;
    }
    return "TRY" as const;
  }, [type]);

  // Fiyatı seçilen para birimine çevir
  const displayPrice = useMemo(() => {
    if (!rates || currentPrice === 0) return currentPrice;
    return convertCurrency(currentPrice, originalCurrency, settings.displayCurrency, rates);
  }, [currentPrice, originalCurrency, settings.displayCurrency, rates]);

  // Validasyon
  const validate = useCallback(() => {
    const newErrors: { amount?: string; costBasis?: string } = {};

    const amountNum = parseFloat(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      newErrors.amount = "Geçerli bir miktar girin";
    }

    if (costBasis) {
      const costNum = parseFloat(costBasis);
      if (isNaN(costNum) || costNum < 0) {
        newErrors.costBasis = "Geçerli bir maliyet girin";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [amount, costBasis]);

  // Kaydet
  const handleSave = useCallback(async () => {
    if (!validate()) return;

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const amountNum = parseFloat(amount);
      const costBasisNum = costBasis ? parseFloat(costBasis) : currentPrice;

      // Orijinal para birimini belirle (crypto USD, diğerleri TRY)
      let saveCurrency: "USD" | "TRY" | "EUR" = "TRY";
      if (type === "crypto") {
        saveCurrency = "USD";
      }

      await addAsset({
        type,
        symbol,
        name,
        amount: amountNum,
        costBasis: costBasisNum,
        originalCurrency: saveCurrency,
        lastPrice: currentPrice,
        currentPrice,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
      // Bir sonraki frame'de ana sayfaya dön
      setTimeout(() => {
        router.replace("/(tabs)");
      }, 100);
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Hata", "Varlık eklenirken bir hata oluştu");
    } finally {
      setIsLoading(false);
    }
  }, [
    validate,
    amount,
    costBasis,
    currentPrice,
    type,
    symbol,
    name,
    addAsset,
    router,
  ]);

  // İptal
  const handleCancel = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <KeyboardAvoidingView
      style={[styles.container, isDark && styles.containerDark]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header Bar */}
      <View style={[styles.headerBar, isDark && styles.headerBarDark]}>
        <Text style={[styles.headerTitle, isDark && styles.textLight]}>
          Varlık Ekle
        </Text>
        <Pressable 
          style={styles.closeButton} 
          onPress={() => {
            Keyboard.dismiss();
            router.back();
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons 
            name="chevron-down" 
            size={28} 
            color={isDark ? "#9CA3AF" : "#6B7280"} 
          />
        </Pressable>
      </View>
      
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {/* Asset Info Header */}
        <Card style={styles.headerCard} variant="elevated" isDark={isDark}>
          <View style={styles.headerRow}>
            <View style={styles.headerInfo}>
              <Text style={[styles.symbol, isDark && styles.textLight]}>
                {symbol}
              </Text>
              <Text style={[styles.name, isDark && styles.textMuted]}>
                {name}
              </Text>
            </View>
            <Badge type={type} />
          </View>
          {currentPrice > 0 && (
            <Text style={styles.price}>
              Güncel Fiyat: {formatPrice(displayPrice, settings.displayCurrency)}
            </Text>
          )}
        </Card>

        {/* Amount Input */}
        <View style={styles.inputContainer}>
          <Text style={[styles.label, isDark && styles.textLight]}>
            Miktar *
          </Text>
          <TextInput
            style={[
              styles.input,
              isDark && styles.inputDark,
              errors.amount && styles.inputError,
            ]}
            placeholder="Örn: 0.5"
            placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={(text) => {
              setAmount(text.replace(",", "."));
              setErrors((prev) => ({ ...prev, amount: undefined }));
            }}
          />
          {errors.amount && (
            <Text style={styles.errorText}>{errors.amount}</Text>
          )}
        </View>

        {/* Cost Basis Input (Optional) */}
        <View style={styles.inputContainer}>
          <Text style={[styles.label, isDark && styles.textLight]}>
            Alış Fiyatı (Opsiyonel)
          </Text>
          <TextInput
            style={[
              styles.input,
              isDark && styles.inputDark,
              errors.costBasis && styles.inputError,
            ]}
            placeholder="Boş bırakılırsa güncel fiyat kullanılır"
            placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
            keyboardType="decimal-pad"
            value={costBasis}
            onChangeText={(text) => {
              setCostBasis(text.replace(",", "."));
              setErrors((prev) => ({ ...prev, costBasis: undefined }));
            }}
          />
          {errors.costBasis && (
            <Text style={styles.errorText}>{errors.costBasis}</Text>
          )}
          <Text style={[styles.hint, isDark && styles.textMuted]}>
            Kar/zarar hesabı için alış fiyatını girebilirsiniz
          </Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttons}>
          <Button
            title="İptal"
            onPress={handleCancel}
            variant="ghost"
            style={styles.cancelButton}
          />
          <Button
            title="Kaydet"
            onPress={handleSave}
            variant="primary"
            loading={isLoading}
            style={styles.saveButton}
          />
        </View>
      </ScrollView>
      <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />
    </KeyboardAvoidingView>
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
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  headerBarDark: {
    borderBottomColor: "#374151",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 16,
    paddingTop: 24,
  },
  headerCard: {
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  headerInfo: {
    flex: 1,
  },
  symbol: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1F2937",
  },
  name: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
  price: {
    fontSize: 16,
    color: "#6366F1",
    fontWeight: "600",
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    color: "#1F2937",
    borderWidth: 2,
    borderColor: "#E5E7EB",
  },
  inputDark: {
    backgroundColor: "#1F2937",
    borderColor: "#374151",
    color: "#F3F4F6",
  },
  inputError: {
    borderColor: "#EF4444",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
  },
  hint: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 6,
  },
  textLight: {
    color: "#F3F4F6",
  },
  textMuted: {
    color: "#9CA3AF",
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 2,
  },
});
