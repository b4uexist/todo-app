import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { TodoProvider } from './contexts/TodoContext';
import { ToastProvider } from './contexts/ToastContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Today from './pages/Today';
import Upcoming from './pages/Upcoming';
import Completed from './pages/Completed';
import SetupProfile from './pages/SetupProfile';
import Setting from './pages/Setting';

// Components
import ToastContainer from './components/ToastContainer';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';



function App() {
  
  useEffect(() => {
    const errorHandler = (e) => {
      if (e.message === 'ResizeObserver loop completed with undelivered notifications.') {
        e.stopImmediatePropagation()
        return
      }
    }
    
    window.addEventListener('error', errorHandler)
    
    return () => {
      window.removeEventListener('error', errorHandler)
    }
  }, [])

  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <TodoProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

              {/* Setup Profile */}
              <Route path="/setup-profile" element={
                <ProtectedRoute>
                  <SetupProfile />
                </ProtectedRoute>
              } />

              {/* Protected routes with Layout */}
              <Route element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route path="/today" element={<Today />} />
                <Route path="/upcoming" element={<Upcoming />} />
                <Route path="/completed" element={<Completed />} />
                <Route path="/settings" element={<Setting />} />

                {/* Root redirect */}
                <Route path="/" element={<Navigate to="/today" replace />} />

              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            {/* Toast Container */}
            <ToastContainer />
          </TodoProvider>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
