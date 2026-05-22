import { Toaster } from 'react-hot-toast';

export default function ToastConfig() {
  return (
    <Toaster
      position="top-right"
      gutter={8}
      toastOptions={{
        duration: 3000,
        style: {
          background: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: '#F1F5F9',
          fontFamily: 'Outfit, sans-serif',
          fontSize: '0.875rem',
          borderRadius: '12px',
          padding: '12px 16px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
        },
        success: {
          iconTheme: { primary: '#6EE7B7', secondary: '#080C14' },
        },
        error: {
          iconTheme: { primary: '#F87171', secondary: '#080C14' },
        },
      }}
    />
  );
}
