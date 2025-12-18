import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.js'
import { useTodos } from '../contexts/TodoContext.js'
import { ClockIcon, CheckCircleIcon, CogIcon, ArrowRightOnRectangleIcon, HomeIcon, XMarkIcon } from '@heroicons/react/24/outline'

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth()
  const { todayTodos, upcomingTodos, completedTodos } = useTodos()
  const location = useLocation()

  const menuItems = [
    { name: 'امروز', path: '/today', icon: HomeIcon, count: todayTodos?.length || 0, activeCount: todayTodos?.filter(todo => !todo.completed).length || 0 },
    { name: 'آینده', path: '/upcoming', icon: ClockIcon, count: upcomingTodos?.length || 0 },
    { name: 'انجام شده', path: '/completed', icon: CheckCircleIcon, count: completedTodos?.length || 0 },
    { name: 'تنظیمات', path: '/settings', icon: CogIcon }
  ]

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Error logging out:', error)
    }
  }

  const getUserDisplayName = () => {
    const firstName = user?.firstName || ''
    const lastName = user?.lastName || ''
    const fullName = `${firstName} ${lastName}`.trim()
    
    return fullName || user?.email?.split('@')[0] || 'کاربر'
  }

  return (
    <>
      {/* اورلی سایدبار برای موبایل */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* سایدبار */}
      <aside className={`
        fixed top-0 right-0 z-50 h-screen w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0 lg:shadow-md lg:h-full lg:z-auto
        ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* هدر سایدبار */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-8 h-8 bg-violet-600 dark:bg-violet-500 rounded-lg flex items-center justify-center">
                <CheckCircleIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">TodoApp</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">مدیریت وظایف</p>
              </div>
            </div>

            {/* دکمه بستن برای موبایل*/}
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-md text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* اطلاعات کاربر */}
          <div className="flex items-center space-x-3 space-x-reverse">
            <div className="flex-1 p-4">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {getUserDisplayName()}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {user?.email || ''}
              </p>
            </div>
          </div>

          {/* منو سایدبار */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors
                  ${isActive
                    ? 'bg-violet-100 dark:bg-violet-900 text-violet-800 dark:text-violet-200'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-violet-50 dark:hover:bg-violet-800 hover:text-violet-700 dark:hover:text-violet-200'
                  }
                `}
              >
                <div className="flex items-center space-x-3 space-x-reverse">
                  <item.icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </div>

                {item.count !== undefined && item.count > 0 && (
                  <span className={`
                    inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full
                    ${location.pathname === item.path
                      ? 'bg-violet-200 dark:bg-violet-700 text-violet-800 dark:text-violet-200'
                      : 'bg-violet-200 dark:bg-violet-700 text-violet-600 dark:text-violet-300'
                    }
                  `}>
                    {item.activeCount !== undefined ? item.activeCount : item.count}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* فوتر سایدبار */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
            <button
              onClick={handleLogout}
              className="flex items-center space-x-3 space-x-reverse w-full px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900 dark:hover:bg-opacity-50 transition-colors"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
