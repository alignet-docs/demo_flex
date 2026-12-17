import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const themeVariables = {
  '--color-primary': import.meta.env.VITE_COLOR_PRIMARY || '#EF784C',
  '--color-secondary': import.meta.env.VITE_COLOR_SECONDARY || '#BF501C',
  '--color-background': import.meta.env.VITE_COLOR_BACKGROUND || '#111617',
  '--color-surface': import.meta.env.VITE_COLOR_SURFACE || '#242526',
  '--color-text-primary': import.meta.env.VITE_COLOR_TEXT_PRIMARY || '#F5F3EE',
  '--color-text-secondary': import.meta.env.VITE_COLOR_TEXT_SECONDARY || '#C5C5C3',
  '--color-muted': import.meta.env.VITE_COLOR_MUTED || '#929594',
}

Object.entries(themeVariables).forEach(([property, value]) => {
  document.documentElement.style.setProperty(property, value)
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
