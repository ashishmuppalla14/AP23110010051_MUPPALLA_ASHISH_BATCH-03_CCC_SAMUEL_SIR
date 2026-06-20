import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import ApplyLeave from './pages/ApplyLeave';
import LeaveHistory from './pages/LeaveHistory';
import LeaveApproval from './pages/LeaveApproval';
import EmployeeSearch from './pages/EmployeeSearch';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected Routes nested under Layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* Default route redirect to dashboard */}
        <Route index element={<Navigate to="/dashboard" replace />} />
        
        {/* Common Dashboard */}
        <Route path="dashboard" element={<Dashboard />} />

        {/* Employee Only Routes */}
        <Route
          path="apply-leave"
          element={
            <ProtectedRoute allowedRoles={['employee']}>
              <ApplyLeave />
            </ProtectedRoute>
          }
        />
        <Route
          path="leave-history"
          element={
            <ProtectedRoute allowedRoles={['employee']}>
              <LeaveHistory />
            </ProtectedRoute>
          }
        />

        {/* Admin Only Routes */}
        <Route
          path="approvals"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <LeaveApproval />
            </ProtectedRoute>
          }
        />
        <Route
          path="employees"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <EmployeeSearch />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
