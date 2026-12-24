import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ErrorBoundary from './components/ErrorBoundary'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import DisasterPredictionPage from './pages/DisasterPredictionPage'
import LiveMonitoringPage from './pages/LiveMonitoringPage'
import DisasterMapPage from './pages/DisasterMapPage'
import EmergencyAlertsPage from './pages/EmergencyAlertsPage'
import EmergencyResponsePage from './pages/EmergencyResponsePage'
import HistoricalAnalyticsPage from './pages/HistoricalAnalyticsPage'
import ReportsPage from './pages/ReportsPage'
import ProfilePage from './pages/ProfilePage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import SystemSettingsPage from './pages/SystemSettingsPage'

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/predict" element={<DisasterPredictionPage />} />
              <Route path="/monitoring" element={<LiveMonitoringPage />} />
              <Route path="/map" element={<DisasterMapPage />} />
              <Route path="/alerts" element={<EmergencyAlertsPage />} />
              <Route path="/response" element={<EmergencyResponsePage />} />
              <Route path="/analytics" element={<HistoricalAnalyticsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/settings" element={<SystemSettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  )
}
