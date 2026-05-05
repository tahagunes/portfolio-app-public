// hooks/useAppState.ts
// App foreground/background state detection

import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';

interface UseAppStateOptions {
    onForeground?: () => void;
    onBackground?: () => void;
}

/**
 * App state hook - uygulamanın ön planda mı arka planda mı olduğunu takip et
 */
export function useAppState(options: UseAppStateOptions = {}) {
    const { onForeground, onBackground } = options;
    const appState = useRef<AppStateStatus>(AppState.currentState);
    const [isActive, setIsActive] = useState(appState.current === 'active');

    const handleAppStateChange = useCallback(
        (nextAppState: AppStateStatus) => {
            // Arka plandan ön plana geçiş
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active'
            ) {
                setIsActive(true);
                onForeground?.();
            }

            // Ön plandan arka plana geçiş
            if (
                appState.current === 'active' &&
                nextAppState.match(/inactive|background/)
            ) {
                setIsActive(false);
                onBackground?.();
            }

            appState.current = nextAppState;
        },
        [onForeground, onBackground]
    );

    useEffect(() => {
        const subscription = AppState.addEventListener('change', handleAppStateChange);

        return () => {
            subscription.remove();
        };
    }, [handleAppStateChange]);

    return { isActive, appState: appState.current };
}

export default useAppState;
