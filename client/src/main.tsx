import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#161a22',
            color: '#e8eaf0',
            border: '1px solid #2a2f3d',
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#f59e0b', secondary: '#161a22' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#161a22' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
