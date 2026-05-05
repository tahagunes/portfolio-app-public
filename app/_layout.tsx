import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Ionicons } from "@expo/vector-icons";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Pressable } from "react-native";
import "react-native-reanimated";

import { ThemeContextProvider, ToastProvider, useTheme } from "@/context";
import { QueryProvider } from "@/providers/QueryProvider";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary
} from "expo-router";

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: "(tabs)",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  return (
    <QueryProvider>
      <ThemeContextProvider>
        <ThemedApp />
      </ThemeContextProvider>
    </QueryProvider>
  );
}

function ThemedApp() {
  const { colorScheme, isDark } = useTheme();
  const router = useRouter();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <ToastProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="search/index"
            options={{
              presentation: "modal",
              title: "Varlık Ekle",
              headerShown: true,
              headerRight: () => (
                <Pressable
                  onPress={() => router.back()}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={{ padding: 4 }}
                >
                  <Ionicons
                    name="chevron-down"
                    size={28}
                    color={isDark ? "#9CA3AF" : "#6B7280"}
                  />
                </Pressable>
              ),
            }}
          />
          <Stack.Screen
            name="modal"
            options={{
              presentation: "formSheet",
              headerShown: false,
              gestureEnabled: true,
              gestureDirection: "vertical",
            }}
          />
        </Stack>
      </ToastProvider>
    </ThemeProvider>
  );
}
