import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './styles/globals.css'

// Note: StrictMode is disabled to prevent double-rendering issues with motion animations
ReactDOM.createRoot(document.getElementById('root')!).render(
  <App />
)
