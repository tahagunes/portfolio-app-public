// hooks/useNetworkStatus.ts
// Network durumu izleme hook'u
// NOT: Tam işlevsellik için @react-native-community/netinfo kurulmalı

import { useCallback, useEffect, useState } from "react";

// NetInfo opsiyonel - kurulu değilse varsayılan online değeri döner
let NetInfo: any = null;
try {
    // @ts-ignore - dynamic import
    NetInfo = require("@react-native-community/netinfo").default;
} catch (e) {
    // NetInfo yüklü değil
}

interface UseNetworkStatusReturn {
    isConnected: boolean;
    isInternetReachable: boolean | null;
    connectionType: string | null;
    refresh: () => Promise<void>;
}

/**
 * Network durumunu izle
 * Çevrimdışı/çevrimiçi durumu takip eder
 */
export function useNetworkStatus(): UseNetworkStatusReturn {
    const [isConnected, setIsConnected] = useState(true);
    const [isInternetReachable, setIsInternetReachable] = useState<
        boolean | null
    >(true);
    const [connectionType, setConnectionType] = useState<string | null>("unknown");

    const handleNetworkChange = useCallback((state: any) => {
        setIsConnected(state.isConnected ?? true);
        setIsInternetReachable(state.isInternetReachable);
        setConnectionType(state.type);
    }, []);

    useEffect(() => {
        // NetInfo yüklü değilse varsayılan online durumu kullan
        if (!NetInfo) {
            return;
        }

        // İlk durumu al
        NetInfo.fetch().then(handleNetworkChange);

        // Değişiklikleri dinle
        const unsubscribe = NetInfo.addEventListener(handleNetworkChange);

        return () => {
            unsubscribe();
        };
    }, [handleNetworkChange]);

    const refresh = useCallback(async () => {
        if (!NetInfo) return;
        const state = await NetInfo.fetch();
        handleNetworkChange(state);
    }, [handleNetworkChange]);

    return {
        isConnected,
        isInternetReachable,
        connectionType,
        refresh,
    };
}

export default useNetworkStatus;
