import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../components/common/ProtectedRoute.jsx'
import { AppLayout } from '../components/layout/AppLayout.jsx'
import { AuthLayout } from '../components/layout/AuthLayout.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import PantryPage from '../pages/PantryPage.jsx'
import RecipeSuggestionsPage from '../pages/RecipeSuggestionsPage.jsx'
import RegisterPage from '../pages/RegisterPage.jsx'
import SavedRecipesPage from '../pages/SavedRecipesPage.jsx'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/pantry" element={<PantryPage />} />
          <Route path="/recipes/suggest" element={<RecipeSuggestionsPage />} />
          <Route path="/recipes/saved" element={<SavedRecipesPage />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
