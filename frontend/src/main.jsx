import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { LearnProvider } from './context/LearnContext.jsx'
import { ExperimentProvider } from './context/ExperimentContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <LearnProvider>
        <ExperimentProvider>
          <App />
        </ExperimentProvider>
      </LearnProvider>
    </AuthProvider>
  </StrictMode>,
)
