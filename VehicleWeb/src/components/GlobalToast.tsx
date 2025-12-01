import React from 'react';
import { useGlobalToast } from '../contexts/ToastContext';

const GlobalToast: React.FC = () => {
  const { toasts, removeToast } = useGlobalToast();

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'success':
        return { bg: 'bg-green-500', icon: 'fa-check-circle' };
      case 'error':
        return { bg: 'bg-red-500', icon: 'fa-exclamation-circle' };
      case 'warning':
        return { bg: 'bg-yellow-500', icon: 'fa-exclamation-triangle' };
      case 'info':
        return { bg: 'bg-blue-500', icon: 'fa-info-circle' };
      default:
        return { bg: 'bg-gray-500', icon: 'fa-info-circle' };
    }
  };

  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2">
      {toasts.map((toast) => {
        const styles = getTypeStyles(toast.type);
        return (
          <div
            key={toast.id}
            className={`px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 ${styles.bg} text-white animate-slide-in-right`}
          >
            <div className="flex items-center space-x-2">
              <i className={`fas ${styles.icon}`}></i>
              <span>{toast.message}</span>
              <button
                onClick={() => removeToast(toast.id)}
                className="ml-2 text-white hover:text-gray-200"
              >
                <i className="fas fa-times text-sm"></i>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default GlobalToast;