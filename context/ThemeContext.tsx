// context/ThemeContext.tsx
// Tema yönetimi için Context

import { APP_CONFIG } from "@/constants/config";
import { asyncStorageAdapter } from "@/services/storage";
import { ThemeMode } from "@/types/settings";
import React, {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { useColorScheme as useSystemColorScheme } from "react-native";

type ColorScheme = "light" | "dark";

interface ThemeContextValue {
    theme: ThemeMode;
    colorScheme: ColorScheme;
    setTheme: (theme: ThemeMode) => Promise<void>;
    isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeContextProvider({ children }: { children: ReactNode }) {
    const systemColorScheme = useSystemColorScheme();
    const [theme, setThemeState] = useState<ThemeMode>("system");
    const [isLoaded, setIsLoaded] = useState(false);

    // İlk yüklemede tema tercihini oku
    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const settings = await asyncStorageAdapter.getSettings();
            if (settings?.theme) {
                setThemeState(settings.theme);
            }
        } catch (err) {
            console.error("Error loading theme:", err);
        } finally {
            setIsLoaded(true);
        }
    };

    // Tema değiştir ve kaydet
    const setTheme = useCallback(async (newTheme: ThemeMode) => {
        try {
            setThemeState(newTheme);
            const settings = await asyncStorageAdapter.getSettings();
            await asyncStorageAdapter.saveSettings({
                ...(settings || APP_CONFIG.DEFAULT_SETTINGS),
                theme: newTheme,
            });
        } catch (err) {
            console.error("Error saving theme:", err);
        }
    }, []);

    // Gerçek renk şemasını hesapla
    const colorScheme: ColorScheme =
        theme === "system"
            ? (systemColorScheme as ColorScheme) || "light"
            : theme;

    const isDark = colorScheme === "dark";

    // Tema yüklenene kadar bekle (splash screen zaten gösteriliyor)
    if (!isLoaded) {
        return null;
    }

    return (
        <ThemeContext.Provider value={{ theme, colorScheme, setTheme, isDark }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used within a ThemeContextProvider");
    }
    return context;
}

// useColorScheme yerine kullanılacak hook
export function useAppColorScheme(): ColorScheme {
    const context = useContext(ThemeContext);
    if (!context) {
        // Fallback - context dışında kullanılırsa sistem temasını döndür
        const systemScheme = useSystemColorScheme();
        return (systemScheme as ColorScheme) || "light";
    }
    return context.colorScheme;
}

export default ThemeContext;
