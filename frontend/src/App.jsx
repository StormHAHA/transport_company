import { Route, Routes } from 'react-router-dom'
import AnalyticsPage from './pages/AnalyticsPage.jsx'
import AppLayout from './components/layout/AppLayout.jsx'
import ProtectedRoute from './components/layout/ProtectedRoute.jsx'
import ChangePasswordPage from './pages/ChangePasswordPage.jsx'
import DocumentPage from './pages/DocumentPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ManualPage from './pages/ManualPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import TablePage from './pages/TablePage.jsx'
import UsersPage from './pages/UsersPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="tables/:table" element={<TablePage />} />
        <Route path="documents/:code" element={<DocumentPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="password" element={<ChangePasswordPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="manual" element={<ManualPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
