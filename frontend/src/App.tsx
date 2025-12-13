import React from 'react';
import { AppRouter } from './router';
import { ToastProvider } from './hooks/useToast';
import './styles/globals.css';

function App() {
  return (
    <ToastProvider>
      <AppRouter />
    </ToastProvider>
  );
}

export default App;

