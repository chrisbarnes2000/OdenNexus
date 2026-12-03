import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './shared/components/layout/ErrorBoundary';
import { MemberGateProvider } from './shared/context/MemberGateContext';
import './index.css';

// Suppress benign Vite HMR websocket errors which are expected in this environment
if (typeof window !== 'undefined') {
  const originalError = console.error;
  console.error = (...args) => {
    const msg = args[0] && typeof args[0] === 'string' ? args[0] : '';
    if (msg.includes('[vite] failed to connect to websocket')) return;
    if (msg.includes('ResizeObserver loop completed with undelivered notifications')) return;
    if (msg.includes('ResizeObserver loop limit exceeded')) return;
    
    originalError.apply(console, args);
  };

  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason && event.reason.message && event.reason.message.includes('WebSocket closed without opened')) {
      event.preventDefault();
      event.stopPropagation();
    }
  });

  window.addEventListener('error', (e) => {
    if (e.message.includes('ResizeObserver loop completed with undelivered notifications') || 
        e.message.includes('ResizeObserver loop limit exceeded')) {
      e.stopImmediatePropagation();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <MemberGateProvider>
        <App />
      </MemberGateProvider>
    </ErrorBoundary>
  </StrictMode>,
);
