import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from './LoadingSpinner'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isNewUser = localStorage.getItem('isNewUser') === 'true';
  
  if (isNewUser && location.pathname !== '/setup-profile') {
    return <Navigate to="/setup-profile" replace />;
  }

  if (!isNewUser && location.pathname === '/setup-profile') {
    return <Navigate to="/today" replace />;
  }

  return children
}

export default ProtectedRoute
