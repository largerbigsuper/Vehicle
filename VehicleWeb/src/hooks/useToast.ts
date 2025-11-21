import { useGlobalToast } from '../contexts/ToastContext';

export interface ToastState {
  isVisible: boolean;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export const useToast = () => {
  const { showToast: globalShowToast } = useGlobalToast();

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    globalShowToast(message, type);
  };

  const hideToast = () => {
    // 全局Toast自动管理，不需要手动隐藏
  };

  // 返回兼容的接口
  return {
    toast: { isVisible: false, message: '', type: 'info' as const },
    showToast,
    hideToast
  };
};