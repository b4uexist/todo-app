import React, { createContext, useContext, useReducer, useEffect } from 'react'
import api from '../utils/api' 
import { useToast } from './ToastContext'

const AuthContext = createContext()

// Actions
const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_USER: 'SET_USER',
  UPDATE_USER: 'UPDATE_USER',
  LOGOUT: 'LOGOUT',
  SET_ERROR: 'SET_ERROR',
  SET_NEW_USER: 'SET_NEW_USER'
}

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  error: null,
  isNewUser: false
}

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      }

    case AUTH_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        loading: false,
        error: null
      }

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      }

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false
      }

    case AUTH_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      }
    case AUTH_ACTIONS.SET_NEW_USER:
      return {
        ...state,
        isNewUser: action.payload
      }
    default:
      return state
  }
}

// Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)
  const { showToast } = useToast()

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const savedUser = localStorage.getItem('user');
        const accessToken = localStorage.getItem('access_token');

        if (savedUser && accessToken) {
          try {
            const user = JSON.parse(savedUser);
            
            api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
            
            // بررسی اعتبار توکن از سرور
            try {
              await api.get('/auth/verify-token/');
              dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user });
            } catch (error) {
              if (error.response?.status === 401) { // توکن نامعتبر است
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user');
                localStorage.removeItem('isNewUser');
                delete api.defaults.headers.common['Authorization'];
              }
            }
          } catch (error) {
            localStorage.removeItem('user');
            localStorage.removeItem('isNewUser');
          }
        }
        
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      } catch (error) {
        console.error('Error checking auth status:', error);
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true })

      const response = await api.post('/auth/login/', userData);
      const { user, tokens } = response.data;

      localStorage.setItem('access_token', tokens.access);
      localStorage.setItem('refresh_token', tokens.refresh);
      localStorage.setItem('user', JSON.stringify(user));
      
      localStorage.removeItem('isNewUser');

      // تنظیم هدر Authorization
      api.defaults.headers.common['Authorization'] = `Bearer ${tokens.access}`;

      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user })
      showToast('ورود موفقیت‌آمیز بود', 'success')

      return user
    } catch (error) {
      const errorMessage = error.response?.data?.detail || error.response?.data?.error || 'خطا در ورود به سیستم';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: errorMessage })
      showToast(errorMessage, 'error')
      throw error
    }
  }

  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true })

      const response = await api.post('/auth/register/', {
        email: userData.email,
        password: userData.password,
        password2: userData.confirmPassword,
        first_name: userData.firstName || '',
        last_name: userData.lastName || '',
      })

      const data = response.data;

      if (data.tokens) {
        localStorage.setItem('access_token', data.tokens.access)
        localStorage.setItem('refresh_token', data.tokens.refresh)
        api.defaults.headers.common['Authorization'] = `Bearer ${data.tokens.access}`;
      }

      const user = {
        id: data.user.id,
        firstName: data.user.first_name || userData.firstName,
        lastName: data.user.last_name || userData.lastName,
        email: data.user.email,
        phone: data.user.phone || '',
        createdAt: data.user.date_joined
      }

      localStorage.setItem('user', JSON.stringify(user))
      localStorage.setItem('isNewUser', 'true')
      
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user })
      dispatch({ type: AUTH_ACTIONS.SET_NEW_USER, payload: true })
      showToast('ثبت‌نام با موفقیت انجام شد', 'success')

      return user
    } catch (error) {
      const errorMessage = error.response?.data?.detail || error.response?.data?.error || 'خطا در ثبت‌نام';
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: errorMessage })
      showToast(errorMessage, 'error')
      throw error
    }
  }

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      
      if (refreshToken) {
        await api.post('/auth/logout/', { refresh: refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      localStorage.removeItem('isNewUser');
      
      delete api.defaults.headers.common['Authorization'];
      
      dispatch({ type: AUTH_ACTIONS.LOGOUT })
      showToast('خروج با موفقیت انجام شد', 'success')
    }
  }

  const updateProfile = async (updatedData) => {
    try {
      const response = await api.patch('/auth/profile/', updatedData)
    
      const responseUser = response.data.user || response.data;

      const updatedUser = {
        id: responseUser.id,
        firstName: responseUser.first_name,
        lastName: responseUser.last_name,
        email: responseUser.email,
        phone: responseUser.phone || '',
        createdAt: responseUser.date_joined,
        isVerified: responseUser.is_verified
      }

      localStorage.setItem('user', JSON.stringify(updatedUser))

      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: updatedUser })
    
      localStorage.removeItem('isNewUser')
    
      showToast(response.data.message || 'پروفایل با موفقیت به‌روزرسانی شد', 'success')
    
      return updatedUser
    } catch (error) {
      const errorMessage = error.response?.data?.detail || 'خطا در به‌روزرسانی پروفایل'
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: errorMessage })
      showToast(errorMessage, 'error')
      throw error
    }
  }

  const updateUserData = (userData) => {
    const currentUser = state.user;
    const updatedUser = {
      ...currentUser,
      ...userData
    };
  
    localStorage.setItem('user', JSON.stringify(updatedUser));
  
    dispatch({ type: AUTH_ACTIONS.UPDATE_USER, payload: userData  });
  }

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await api.post('/auth/change-password/', {
        old_password: currentPassword,
        new_password: newPassword,
        new_password2: newPassword
      })

      showToast('رمز عبور با موفقیت تغییر یافت', 'success')
      return true
    } catch (error) {
      let errorMessage = 'خطا در تغییر رمز عبور';
    
      if (error.response?.data) {
        const errors = error.response.data;
        if (errors.old_password) {
          errorMessage = 'رمز عبور فعلی اشتباه است';
        } else if (errors.new_password) {
          errorMessage = errors.new_password[0];
        } else if (errors.new_password2) {
          errorMessage = errors.new_password2[0];
        } else if (errors.detail) {
          errorMessage = errors.detail;
        }
      }
    
      showToast(errorMessage, 'error')
      throw error
    }
  }

  const deleteAccount = async () => {
    try {
      const response = await api.delete('/auth/delete-account/')
      console.log('Delete response:', response)

      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      localStorage.removeItem('todos')
      localStorage.removeItem('isNewUser')
      
      // Reset axios headers
      delete api.defaults.headers.common['Authorization']
      
      dispatch({ type: AUTH_ACTIONS.LOGOUT })
      
      showToast('حساب کاربری با موفقیت حذف شد', 'success')
      return true
    } catch (error) {
      console.error('Delete account error:', error)
      console.error('Error response:', error.response)
      showToast(
        error.response?.data?.error || 'خطا در حذف حساب کاربری',
        'error'
      )
      throw error
    }
  }

  const value = {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    error: state.error,
    isNewUser: state.isNewUser,
    login,
    register,
    logout,
    updateProfile,
    updateUserData,
    changePassword,
    deleteAccount
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export default AuthContext
