import React from 'react'
import { useAuth } from '../contexts/AuthContext'

const LoadingSpinner = ({ size = 'default', message = null, show = null }) => {
  const auth = useAuth()
  const authLoading = auth.loading
  // Show loading spinner if explicitly requested or if auth is loading
  const shouldShow = show !== null ? show : authLoading

  if (!shouldShow) return null

  const sizeClasses = {
    small: 'h-4 w-4',
    default: 'h-8 w-8',
    large: 'h-12 w-12'
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-gray-900 bg-opacity-90 dark:bg-opacity-90" dir="rtl">
      <div className="text-center">
        <div className={`animate-spin rounded-full border-b-2 border-violet-600 dark:border-violet-400 mx-auto ${sizeClasses[size]}`}></div>
        {message && (
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">{message}</p>
        )}
        {!message && (
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">در حال بارگیری...</p>
        )}
      </div>
    </div>
  )
}

export default LoadingSpinner
