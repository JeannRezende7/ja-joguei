import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { ToastProvider } from './context/ToastContext';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';
import OfflineNotice from './components/OfflineNotice';
// Registra a captura do convite de instalação logo na abertura.
import './pwa/installPrompt';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ToastProvider>
      <App />
      <OfflineNotice />
    </ToastProvider>
  </React.StrictMode>
);

serviceWorkerRegistration.register();