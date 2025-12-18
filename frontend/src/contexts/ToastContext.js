import React, { createContext, useContext, useState } from 'react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const toast = {
      id: Date.now() + Math.random(),
      message,
      type
    };
    
    setToasts(prev => [...prev, toast]);

    // Auto remove after 3 seconds
    setTimeout(() => {
      dismissToast(toast.id);
    }, 3000);
  };

  const dismissToast = (toastId) => {
    setToasts(prev => prev.filter(toast => toast.id !== toastId));
  };

  const value = {
    toasts,
    showToast,
    dismissToast
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
