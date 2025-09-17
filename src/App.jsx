// src/App.jsx
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import SplashScreen from './pages/Splash.jsx'
import RegistroInicial from "./pages/RegistroInicial.jsx";
import OnboardingShipper from './pages/OnboardingShipper.jsx'
import OnboardingTransportador from './pages/OnboardingTransportador.jsx'
import DashboardShipper from './pages/DashboardShipper.jsx'
import DashboardTransportador from './pages/DashboardTransportador.jsx'
import CrearSolicitud from './pages/CrearSolicitud.jsx'

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/registro" element={<RegistroInicial />} />
        <Route path="/onboarding/shipper" element={<OnboardingShipper />} />
        <Route path="/onboarding/transportador" element={<OnboardingTransportador />} />
        <Route path="/shipper" element={<DashboardShipper />} />
        <Route path="/transportador" element={<DashboardTransportador />} />
        <Route path="/shipper/crear" element={<CrearSolicitud />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </ErrorBoundary>
  )
}
