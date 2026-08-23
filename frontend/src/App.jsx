import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ServicesPage from './pages/ServicesPage';
import CategoriesPage from './pages/CategoriesPage';
import ServiceDetailsPage from './pages/ServiceDetailsPage';
import ProviderProfilePage from './pages/ProviderProfilePage';

// Customer Pages
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerBookingsPage from './pages/CustomerBookingsPage';
import CustomerProfilePage from './pages/CustomerProfilePage';

// Provider Pages
import ProviderDashboard from './pages/ProviderDashboard';
import ProviderServicesPage from './pages/ProviderServicesPage';
import ProviderBookingsPage from './pages/ProviderBookingsPage';
import ProviderAvailabilityPage from './pages/ProviderAvailabilityPage';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminProvidersPage from './pages/AdminProvidersPage';
import AdminCategoriesPage from './pages/AdminCategoriesPage';
import AdminServicesPage from './pages/AdminServicesPage';
import AdminBookingsPage from './pages/AdminBookingsPage';
import AdminReportsPage from './pages/AdminReportsPage';

const App = () => {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-['Plus_Jakarta_Sans',sans-serif]">
            <Navbar />
            
            <div className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/:id" element={<ServiceDetailsPage />} />
                <Route path="/providers/:id" element={<ProviderProfilePage />} />

                {/* Customer Protected Routes */}
                <Route
                  path="/customer/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['CUSTOMER']}>
                      <CustomerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/bookings"
                  element={
                    <ProtectedRoute allowedRoles={['CUSTOMER']}>
                      <CustomerBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/profile"
                  element={
                    <ProtectedRoute allowedRoles={['CUSTOMER', 'PROVIDER', 'ADMIN']}>
                      <CustomerProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Provider Protected Routes */}
                <Route
                  path="/provider/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['PROVIDER']}>
                      <ProviderDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/provider/services"
                  element={
                    <ProtectedRoute allowedRoles={['PROVIDER']}>
                      <ProviderServicesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/provider/bookings"
                  element={
                    <ProtectedRoute allowedRoles={['PROVIDER']}>
                      <ProviderBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/provider/availability"
                  element={
                    <ProtectedRoute allowedRoles={['PROVIDER']}>
                      <ProviderAvailabilityPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/provider/profile"
                  element={
                    <ProtectedRoute allowedRoles={['PROVIDER']}>
                      <CustomerProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Protected Routes */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminUsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/providers"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminProvidersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/categories"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminCategoriesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/services"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminServicesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/bookings"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/reports"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminReportsPage />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </div>

            <Footer />
            <Toast />
          </div>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
};

export default App;
