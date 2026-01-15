import { ReactNode, useCallback, useState } from "react";
import { ToastProps } from "./Toast";
import { ToastContext } from "@shared/ui/Toast";
import { ToastContainer } from "./ToastContainer";


interface ToastProviderProps {
    children: ReactNode;
  }
  
export const ToastProvider = ({ children }: ToastProviderProps) => {
    const [toasts, setToasts] = useState<ToastProps[]>([]);
  
    const handleCloseToast = useCallback((id: string) => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);
  
    const showToast = useCallback(
      (message: string, type: 'success' | 'error' | 'info' = 'success', duration = 3000) => {
        const id = `toast-${Date.now()}-${Math.random()}`;
        const newToast: ToastProps = {
          id,
          message,
          type,
          duration,
          onClose: handleCloseToast,
        };
        setToasts((prev) => [...prev, newToast]);
      },
      [handleCloseToast]
    );
  
    return (
      <ToastContext.Provider value={{ showToast }}>
        {children}
        <ToastContainer toasts={toasts} onClose={handleCloseToast} />
      </ToastContext.Provider>
    );
};  