// context/ToastContext.tsx
// Global Toast Context

import { Toast } from "@/components/common/Toast";
import React, {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useState,
} from "react";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastState {
    visible: boolean;
    message: string;
    type: ToastType;
}

interface ToastContextValue {
    showToast: (message: string, type?: ToastType) => void;
    hideToast: () => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toast, setToast] = useState<ToastState>({
        visible: false,
        message: "",
        type: "info",
    });

    const showToast = useCallback((message: string, type: ToastType = "info") => {
        setToast({ visible: true, message, type });
    }, []);

    const hideToast = useCallback(() => {
        setToast((prev) => ({ ...prev, visible: false }));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast, hideToast }}>
            {children}
            <Toast
                message={toast.message}
                type={toast.type}
                visible={toast.visible}
                onHide={hideToast}
            />
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
}

export default ToastContext;
