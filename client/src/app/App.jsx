import { AuthProvider } from '../context/AuthContext.jsx'
import { AppRouter } from './router.jsx'

function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  )
}

export default App
