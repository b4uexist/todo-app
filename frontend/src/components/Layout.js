import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header.js'
import Sidebar from './Sidebar.js'
import ToastContainer from './ToastContainer'

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleMenuToggle = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const handleSearch = (query) => {
    console.log('Layout - handleSearch called with:', query)
    setSearchQuery(query)
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900" dir="rtl">
      {/* سایدبار */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* محتوا اصلی */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* هدر */}
        <Header
          onMenuToggle={handleMenuToggle}
          onSearch={handleSearch}
        />

        {/* محتوا صفحه */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet context={{ searchQuery }} />
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}

export default Layout
