// hooks/useDebounce.ts
// Debounce hook - arama için gecikme

import { useEffect, useState } from 'react';

/**
 * Değeri belirtilen süre kadar geciktir
 * Arama inputu için kullanılır (her tuşa basmada istek atmamak için)
 */
export function useDebounce<T>(value: T, delay: number = 400): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(timer);
        };
    }, [value, delay]);

    return debouncedValue;
}

export default useDebounce;
