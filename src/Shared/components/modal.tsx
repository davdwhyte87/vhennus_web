// components/Modal.tsx
import React, { type ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closeOnOutsideClick?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  closeOnOutsideClick = true,
}) => {
  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-[#120a16] backdrop-blur-sm transition-opacity ${
          isOpen ? 'opacity-50' : 'opacity-0'
        }`}
        onClick={closeOnOutsideClick ? onClose : undefined}
      />
      
      {/* Modal */}
      <div 
        className={`relative w-full rounded-[28px] bg-white shadow-[0_40px_80px_-30px_rgba(19,11,22,.45)] transition-all ${
          sizeClasses[size]
        } ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e9e9ec] px-6 py-5">
          {title && (
            <h2 className="text-[22px] font-light tracking-[-0.02em] text-[#120a16]">{title}</h2>
          )}
          <button
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full hover:bg-[#f5f5f7]"
            aria-label="Close"
          >
            <X className="h-5 w-5 text-[#5e5668]" />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

export default Modal;