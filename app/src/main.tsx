import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'

const basename = import.meta.env.BASE_URL === './' ? '/' : import.meta.env.BASE_URL;
const rootElement = document.getElementById('root')!;

// Build-time prerender отдаёт текст поисковикам и браузерам без JS.
// Перед запуском интерактивного приложения статическую заглушку очищаем.
rootElement.replaceChildren();

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
