import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import AccountProvider from "./AccountProvider";
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AccountProvider><App /></AccountProvider>
  </StrictMode>,
)
