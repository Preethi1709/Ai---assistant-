import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import LogInteractionPage from './pages/LogInteractionPage'
import InteractionsListPage from './pages/InteractionsListPage'
import HCPListPage from './pages/HCPListPage'
import DashboardPage from './pages/DashboardPage'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/hcps" element={<HCPListPage />} />
        <Route path="/interactions" element={<InteractionsListPage />} />
        <Route path="/log-interaction" element={<LogInteractionPage />} />
      </Routes>
    </Layout>
  )
}
