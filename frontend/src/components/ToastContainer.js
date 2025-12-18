import React from 'react'
import { useToast } from '../contexts/ToastContext'
import { CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, XCircleIcon, XMarkIcon } from '@heroicons/react/24/outline'

const ToastContainer = () => {
  const { toasts, dismissToast } = useToast()

  if (!toasts || toasts.length === 0) return null

  const getToastStyles = (type) => {
    switch (type) {
      case 'success':
        return 'bg-green-500 dark:bg-green-600 border-green-600 dark:border-green-700 text-white'
      case 'error':
        return 'bg-red-500 dark:bg-red-600 border-red-600 dark:border-red-700 text-white'
      case 'warning':
        return 'bg-yellow-500 dark:bg-yellow-600 border-yellow-600 dark:border-yellow-700 text-white'
      case 'info':
      default:
        return 'bg-blue-500 dark:bg-blue-600 border-blue-600 dark:border-blue-700 text-white'
    }
  }

  const getToastIcon = (type) => {
    const iconProps = { className: "h-5 w-5" }

    switch (type) {
      case 'success':
        return <CheckCircleIcon {...iconProps} />
      case 'error':
        return <XCircleIcon {...iconProps} />
      case 'warning':
        return <ExclamationTriangleIcon {...iconProps} />
      case 'info':
      default:
        return <InformationCircleIcon {...iconProps} />
    }
  }

  return (
    <div className="fixed top-20 left-4 z-50 space-y-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            flex items-center justify-between p-4 rounded-lg shadow-lg border-r-4
            transform transition-all duration-300 ease-in-out
            animate-slide-in-left
            ${getToastStyles(toast.type)}
          `}
        >
          <div className="flex items-center space-x-3 space-x-reverse">
            {getToastIcon(toast.type)}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>

          <button
            onClick={() => dismissToast(toast.id)}
            className="flex-shrink-0 mr-3 p-1 rounded hover:bg-black hover:bg-opacity-20 dark:hover:bg-white dark:hover:bg-opacity-20 transition-colors"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}

export default ToastContainer
