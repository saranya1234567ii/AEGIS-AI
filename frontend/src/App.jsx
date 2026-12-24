import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import ErrorBoundary from './components/ErrorBoundary'
import Layout from './components/Layout'
import { PageLoader } from './components/Skeleton'

const LandingPage = lazy(() => import('./pages/LandingPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const DisasterPredictionPage = lazy(() => import('./pages/DisasterPredictionPage'))
const LiveMonitoringPage = lazy(() => import('./pages/LiveMonitoringPage'))
const DisasterMapPage = lazy(() => import('./pages/DisasterMapPage'))
const EmergencyAlertsPage = lazy(() => import('./pages/EmergencyAlertsPage'))
const EmergencyResponsePage = lazy(() => import('./pages/EmergencyResponsePage'))
const HistoricalAnalyticsPage = lazy(() => import('./pages/HistoricalAnalyticsPage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'))
const SystemSettingsPage = lazy(() => import('./pages/SystemSettingsPage'))

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-[#110b22] p-8"><PageLoader /></div>}>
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
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
