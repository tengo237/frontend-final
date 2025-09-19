import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'

// Pages
import LoginPage from './pages/LoginPage'
import EmployeeDashboard from './pages/EmployeeDashboard'

// Context pour l'authentification
import { AuthProvider, useAuth } from './contexts/AuthContext'
import AdminLayout from './components/AdminLayout'
import AdminOverview from './components/admin/AdminOverview'
import EmployeeManagement from './components/admin/EmployeeManagement'
import TaskManagement from './components/admin/TaskManagement'
import MeetingManagement from './components/admin/MeetingManagement'
import MessagingAdmin from './components/admin/MessagingAdmin'
import TimeReports from './components/admin/TimeReports'
import ScheduleManagement from './components/admin/ScheduleManagement'
import EmployeeLayout from './components/EmployeeLayout'
import EmployeeOverview from './components/employee/EmployeeOverview'
import EmployeeTasks from './components/employee/EmployeeTasks'
import EmployeeSchedule from './components/employee/EmployeeSchedule'
import EmployeeTimeTracking from './components/employee/EmployeeTimeTracking'
import EmployeeMeetings from './components/employee/EmployeeMeetings'
import EmployeeMessaging from './components/employee/EmployeeMessaging'

// Composant de protection des routes
function ProtectedRoute({ children, requiredRole }) {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={user?.role === 'administrateur' ? '/admin' : '/employee'} replace />
  }

  return children
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-background">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="administrateur">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />

              <Route path="overview" element={<AdminOverview />} />
              <Route path="employees" element={<EmployeeManagement />} />
              <Route path="tasks" element={<TaskManagement />} />
              <Route path="schedule" element={<ScheduleManagement />} />
              <Route path="meetings" element={<MeetingManagement />} />
              <Route path="messaging" element={<MessagingAdmin />} />
              <Route path="reports" element={<TimeReports />} />
            </Route>
            <Route
              path="/employee"
              element={
                <ProtectedRoute requiredRole="employe">
                  <EmployeeLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<EmployeeOverview />} />
              <Route path="tasks" element={<EmployeeTasks />} />
              <Route path="schedule" element={<EmployeeSchedule />} />
              <Route path="timetracking" element={<EmployeeTimeTracking />} />
              <Route path="meetings" element={<EmployeeMeetings />} />
              <Route path="messaging" element={<EmployeeMessaging />} />
            </Route>
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App

