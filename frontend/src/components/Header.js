import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext.js'
import { useTodos } from '../contexts/TodoContext.js'
import { Bars3Icon, MagnifyingGlassIcon, SunIcon, MoonIcon } from '@heroicons/react/24/outline'

const Header = ({ onMenuToggle, onSearch }) => {
  const { user } = useAuth()
  const { todayTodos } = useTodos()

  const [searchQuery, setSearchQuery] = useState('')
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('app-theme')
    if (savedTheme) {
      setIsDark(savedTheme === 'dark')
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      setIsDark(prefersDark)
    }
  }, [])

  useEffect(() => {
    console.log('Applying theme. isDark:', isDark)
    if (isDark) {
      document.documentElement.classList.add('dark')
      console.log('Added dark class to html')
    } else {
      document.documentElement.classList.remove('dark')
      console.log('Removed dark class from html')
    }
    localStorage.setItem('app-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleTheme = () => {
    setIsDark(!isDark)
  }

  const handleSearchChange = (e) => {
    const query = e.target.value
    setSearchQuery(query)
    onSearch(query)
  }

  const uncompletedCount = todayTodos?.filter(todo => !todo.completed).length || 0
  const currentHour = new Date().getHours()
  const greeting = currentHour < 12 ? 'صبح بخیر' : currentHour < 18 ? 'ظهر بخیر' : 'شب بخیر'

  return (
    <header className="sticky top-0 z-20 bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-2 space-x-reverse">
          {/* دکمه منو */}
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-md text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <Bars3Icon className="h-6 w-6" />
          </button>

          {/* خوش آمدگویی */}
            <div className="hidden md:flex flex-col items-center text-center">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
               {greeting}، {user?.firstName}!
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {uncompletedCount > 0
                  ? `${uncompletedCount} وظیفه برای امروز باقی مانده`
                  : 'همه وظایف امروز تکمیل شده!'
                }
              </p>
            </div>
        </div>

          {/* سرچ باکس */}
          <div className="relative">
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 dark:text-gray-500" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              className="block w-full pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 sm:text-sm"
              placeholder="جستجو..."
              style={{ minWidth: '200px', maxWidth: '300px' }}
            />
          </div>

          {/* دکمه تم */}
          <button
            onClick={toggleTheme}
            className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 rounded-md transition-colors"
            title={isDark ? 'حالت روز' : 'حالت شب'}
          >
            {isDark ? (
              <SunIcon className="h-6 w-6" />
            ) : (
              <MoonIcon className="h-6 w-6" />
            )}
          </button>

      </div>


      {/* خوش آمدگویی موبایل */}
      <div className="md:hidden px-4 pb-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          {greeting}، {user?.firstName}!
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {uncompletedCount > 0
            ? `${uncompletedCount} وظیفه برای امروز`
            : 'همه وظایف تکمیل شده!'
          }
        </p>
      </div>
    </header>
  )
}

export default Header
