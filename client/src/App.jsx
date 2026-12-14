import { Link, Route, Routes } from 'react-router-dom'
import './App.css'
import AppLayout from './components/layout/AppLayout.jsx'
import GuestRoute from './components/routing/GuestRoute.jsx'
import ProtectedRoute from './components/routing/ProtectedRoute.jsx'
import BookAppointmentPage from './pages/BookAppointmentPage.jsx'
import CustomerDashboard from './pages/CustomerDashboard.jsx'
import HomePage from './pages/HomePage.jsx'
import Login from './pages/Login.jsx'
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx'
import Register from './pages/Register.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import AdminAvailabilityPage from './pages/admin/AdminAvailabilityPage.jsx'
import AdminBookingsPage from './pages/admin/AdminBookingsPage.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminServicesPage from './pages/admin/AdminServicesPage.jsx'

function NotFoundPage() {
  return (
    <section className="container py-5 text-center" role="status">
      <h1 className="h2 se-heading fw-bold">Page not found</h1>
      <p className="text-secondary">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/" className="btn se-btn-primary mt-3">
        Return home
      </Link>
    </section>
  )
}

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="book" element={<BookAppointmentPage />} />

        <Route element={<GuestRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="my-appointments" element={<MyAppointmentsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="admin/dashboard" element={<AdminDashboard />} />
          <Route path="admin/services" element={<AdminServicesPage />} />
          <Route path="admin/bookings" element={<AdminBookingsPage />} />
          <Route path="admin/availability" element={<AdminAvailabilityPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
