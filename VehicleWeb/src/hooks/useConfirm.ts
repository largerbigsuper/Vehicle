import { useState } from 'react';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

export interface ConfirmState extends ConfirmOptions {
  isVisible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const useConfirm = () => {
  const [confirmState, setConfirmState] = useState<ConfirmState>({
    isVisible: false,
    title: '',
    message: '',
    confirmText: '确认',
    cancelText: '取消',
    type: 'info',
    onConfirm: () => {},
    onCancel: () => {}
  });

  const confirm = (options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmState({
        isVisible: true,
        title: options.title,
        message: options.message,
        confirmText: options.confirmText || '确认',
        cancelText: options.cancelText || '取消',
        type: options.type || 'info',
        onConfirm: () => {
          setConfirmState(prev => ({ ...prev, isVisible: false }));
          resolve(true);
        },
        onCancel: () => {
          setConfirmState(prev => ({ ...prev, isVisible: false }));
          resolve(false);
        }
      });
    });
  };

  return {
    confirmState,
    confirm
  };
};