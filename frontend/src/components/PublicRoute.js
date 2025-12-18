import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from './LoadingSpinner'

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner />
  }

  if (user) {
    if (!user.firstName || !user.lastName) {
      return <Navigate to="/setup-profile" replace />
    }
    return <Navigate to="/" replace />
  }

  return children
}

export default PublicRoute
