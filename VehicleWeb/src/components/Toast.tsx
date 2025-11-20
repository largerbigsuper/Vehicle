import React, { useState, useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  isVisible: boolean;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const getTypeStyles = () => {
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

  const styles = getTypeStyles();

  return (
    <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 ${styles.bg} text-white`}>
      <div className="flex items-center space-x-2">
        <i className={`fas ${styles.icon}`}></i>
        <span>{message}</span>
      </div>
    </div>
  );
};

export default Toast;