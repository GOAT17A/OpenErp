import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import './Toast.scss';

export interface ToastData {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

interface ToastProps {
  toast: ToastData;
  onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  const getIcon = () => {
    console.log(toast.type);
    switch (toast.type) {
    
      case 'success':
        return <CheckCircle size={20} />;
      case 'error':
        return <XCircle size={20} />;
      case 'warning':
        return <AlertTriangle size={20} />;
      case 'info':
        return <Info size={20} />;
      default:
        return <Info size={20} />;  
    };

  };


  const getMessage = () => {
    switch (toast.type) {
      case 'success':
        return toast.message?.replace("Odoo Server Error", "Server Error");
      case 'error':
          return toast.message?.replace("Odoo Server Error", "Server Error");
        case 'warning':
          return toast.message?.replace("Odoo Server Error", "Server Error");
        case 'info':
          return toast.message?.replace("Odoo Server Error", "Server Error");
        default:
          return toast.message?.replace("Odoo Server Error", "Server Error");
      }
    };




  React.useEffect(() => {
    const duration = toast.duration || 5000;
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onClose]);

  return (
    <div className={`toast toast--${toast.type}`}>
      <div className="toast__icon">
        {getIcon()}
      </div>
      <div className="toast__content">
        <div className="toast__title">{toast.title}</div>
        {toast.message && (
          <div className="toast__message">{getMessage()}</div>
        )}
      </div>
      <button 
        className="toast__close"
        onClick={() => onClose(toast.id)}
      >
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;