import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from './Spinner'

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, profile, loading } = useAuth()

  if (loading) return <PageLoader />
  if (!user) return <Navigate to="/login" replace />
  if (requiredRole && profile?.role !== requiredRole) {
    const redirect = profile?.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard'
    return <Navigate to={redirect} replace />
  }

  return children
}

export default ProtectedRoute
