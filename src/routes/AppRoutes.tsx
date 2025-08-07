import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from '../App';
import Dashboard from '../pages/Customer/Dashboard';
import CustomerPage from '../pages/Admin/CustomerManagement';
import PolicyPage from '../pages/Admin/PolicyManagement';
import ClaimPage from '../pages/Customer/Claims';
import AgentPage from '../pages/Agent/Dashboard';
import NotificationPage from '../pages/Notifications/AlertsPanel';
import UserManagementPage from '../pages/Admin/AgentManagement';
import LoginPage from '../pages/LoginPage';
import SignupPage from '../pages/SignupPage';
import { ProtectedRoute, PublicRoute } from '../components/Navbar/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <PublicRoute>
        <LoginPage />
      </PublicRoute>
    ),
  },
  {
    path: '/signup',
    element: (
      <PublicRoute>
        <SignupPage />
      </PublicRoute>
    ),
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <App />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute allowedRoles={['admin', 'agent', 'customer']}>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: 'customers',
        element: (
          <ProtectedRoute allowedRoles={['admin', 'agent']}>
            <CustomerPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'policies',
        element: (
          <ProtectedRoute allowedRoles={['admin', 'agent', 'customer']}>
            <PolicyPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'claims',
        element: (
          <ProtectedRoute allowedRoles={['admin', 'agent', 'customer']}>
            <ClaimPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'agents',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <AgentPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'notifications',
        element: (
          <ProtectedRoute allowedRoles={['admin', 'agent']}>
            <NotificationPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'users',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <UserManagementPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
]);
