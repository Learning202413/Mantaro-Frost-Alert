import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { initMotionPreference } from './utils/motion'
import App from './App.jsx'

initMotionPreference()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
