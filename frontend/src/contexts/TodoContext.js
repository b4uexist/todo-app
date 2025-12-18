import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext'
import api from '../utils/api'

const TodoContext = createContext()

// Actions
const TODO_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_TODOS: 'SET_TODOS',
  ADD_TODO: 'ADD_TODO',
  UPDATE_TODO: 'UPDATE_TODO',
  DELETE_TODO: 'DELETE_TODO',
  TOGGLE_TODO: 'TOGGLE_TODO',
  CLEAR_COMPLETED: 'CLEAR_COMPLETED',
  SET_ERROR: 'SET_ERROR'
}

// Initial state
const initialState = {
  todos: [], 
  loading: true,
  error: null,
}

// Reducer
const todoReducer = (state, action) => {
  switch (action.type) {
    case TODO_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload }

    case TODO_ACTIONS.SET_TODOS:
      return { 
        ...state, 
        todos: Array.isArray(action.payload) ? action.payload : [], 
        loading: false 
      }

    case TODO_ACTIONS.ADD_TODO:
      return { 
        ...state, 
        todos: [...(state.todos || []), action.payload] 
      }

    case TODO_ACTIONS.UPDATE_TODO:
      return {
        ...state,
        todos: (state.todos || []).map(todo =>
          todo.id === action.payload.id ? action.payload : todo
        )
      }

    case TODO_ACTIONS.DELETE_TODO:
      return {
        ...state,
        todos: (state.todos || []).filter(todo => todo.id !== action.payload)
      }

    case TODO_ACTIONS.TOGGLE_TODO:
      return {
        ...state,
        todos: (state.todos || []).map(todo =>
          todo.id === action.payload.id ? action.payload : todo
        )
      }

    case TODO_ACTIONS.CLEAR_COMPLETED:
      return {
        ...state,
        todos: (state.todos || []).filter(todo => !todo.completed)
      }

    case TODO_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      }

    default:
      return state
  }
}

// Provider component
export const TodoProvider = ({ children }) => {
  const [state, dispatch] = useReducer(todoReducer, initialState);
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();
  
  useEffect(() => {
    if (isAuthenticated) {
      fetchTodos()
    } else {
      dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: [] })
    }
  }, [isAuthenticated])

  const fetchTodos = async () => {
    try {
      dispatch({ type: TODO_ACTIONS.SET_LOADING, payload: true })
      console.log('Fetching todos from API...')
      
      const response = await api.get('/todos/')
      console.log('Todos received:', response.data)
      
      // توجه: API شما صفحه‌بندی دارد
      if (response.data.results) {
        dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: response.data.results })
      } else {
        dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: response.data })
      }
    } catch (error) {
      console.error('Error fetching todos:', error)
      dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: error.message })
      dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: [] })
    }
  }

  const addTodo = async (todoData) => {
    try {
      const dataToSend = {
        title: todoData.title,
        description: todoData.description || '',
        priority: todoData.priority || 'medium',
        category: todoData.category || 'other',
        due_date: todoData.dueDate || todoData.due_date || null,
        due_time: todoData.dueTime || todoData.due_time || null,
      }

      console.log('Sending to server:', dataToSend)

      const response = await api.post('/todos/', dataToSend)
      console.log('Server response:', response.data)
      
      dispatch({ type: TODO_ACTIONS.ADD_TODO, payload: response.data })
      showToast('وظیفه با موفقیت اضافه شد', 'success')
      return response.data
    } catch (error) {
      console.error('Error adding todo:', error.response?.data || error)
      showToast(error.response?.data?.detail || 'خطا در اضافه کردن وظیفه', 'error')
      throw error
    }
  }

  const updateTodo = async (todoId, updates) => {
    try {
      const response = await api.patch(`/todos/${todoId}/`, {
        title: updates.title,
        description: updates.description,
        priority: updates.priority,
        category: updates.category,
        due_date: updates.due_date,
        due_time: updates.due_time,
        completed: updates.completed
      })

      dispatch({ type: TODO_ACTIONS.UPDATE_TODO, payload: response.data })
      showToast('وظیفه با موفقیت به‌روزرسانی شد', 'success')
      return response.data
    } catch (error) {
      console.error('Error updating todo:', error.response?.data || error)
      showToast(error.response?.data?.detail || 'خطا در به‌روزرسانی وظیفه', 'error')
      throw error
    }
  }

  const deleteTodo = async (todoId) => {
    try {
      console.log('Deleting todo:', todoId)
      
      await api.delete(`/todos/${todoId}/`)
      
      dispatch({ type: TODO_ACTIONS.DELETE_TODO, payload: todoId })
      showToast('وظیفه با موفقیت حذف شد', 'success')
    } catch (error) {
      console.error('Error deleting todo:', error.response?.data || error)
      showToast(error.response?.data?.detail || 'خطا در حذف وظیفه', 'error')
      throw error
    }
  }

  const toggleTodo = async (todoId) => {
    try {
      const todo = state.todos.find(t => t.id === todoId)
      if (!todo) {
        throw new Error('Todo not found')
      }

      console.log('Toggling todo:', todoId, 'Current status:', todo.completed)

      const response = await api.patch(`/todos/${todoId}/`, {
        completed: !todo.completed
      })
      
      console.log('Toggle response:', response.data)

      dispatch({ type: TODO_ACTIONS.TOGGLE_TODO, payload: response.data })

      const message = response.data.completed ? 'وظیفه انجام شد' : 'وظیفه به حالت معلق برگشت'
      showToast(message, 'success')

      return response.data
    } catch (error) {
      console.error('Error toggling todo:', error.response?.data || error)
      showToast(error.response?.data?.detail || 'خطا در تغییر وضعیت وظیفه', 'error')
      throw error
    }
  }

  const clearCompleted = async () => {
    try {
      const completedTodos = state.todos.filter(todo => todo.completed)
      
      if (completedTodos.length === 0) {
        showToast('هیچ وظیفه انجام شده‌ای وجود ندارد', 'info')
        return
      }

      console.log('Clearing completed todos:', completedTodos.length)

      const deletePromises = completedTodos.map(todo => 
        api.delete(`/todos/${todo.id}/`)
      )
      
      await Promise.all(deletePromises)
      
      dispatch({ type: TODO_ACTIONS.CLEAR_COMPLETED })
      showToast(`${completedTodos.length} وظیفه انجام شده پاک شد`, 'success')
    } catch (error) {
      console.error('Error clearing completed todos:', error)
      showToast('خطا در پاک کردن وظایف انجام شده', 'error')
      throw error
    }
  }

  const clearAllTodos = async () => {
    try {
    
      // یا حذف یکی یکی todos:
      const deletePromises = state.todos.map(todo => 
        api.delete(`/todos/${todo.id}/`)
      )
      await Promise.all(deletePromises)

      dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: [] })
    
      showToast('همه وظایف با موفقیت پاک شدند', 'success')
    } catch (error) {
      console.error('Error clearing all todos:', error)
      showToast('خطا در پاک کردن وظایف', 'error')
      throw error
    }
  }

  const todayTodos = (state.todos || []).filter(todo => {
    if (!todo.due_date) return true
  
    const today = new Date()
    today.setHours(0, 0, 0, 0)
  
    const dueDate = new Date(todo.due_date)
    dueDate.setHours(0, 0, 0, 0)
  
    return today.getTime() === dueDate.getTime()
  })

  const upcomingTodos = (state.todos || []).filter(todo => {
    if (!todo.due_date || todo.completed) return false
  
    const today = new Date()
    today.setHours(0, 0, 0, 0)
  
    const dueDate = new Date(todo.due_date)
    dueDate.setHours(0, 0, 0, 0)
  
    const isUpcoming = dueDate.getTime() > today.getTime()
  
    console.log(`Todo: "${todo.title}", Due date: ${todo.due_date}, Today: ${today.toISOString().split('T')[0]}, Is upcoming: ${isUpcoming}`)
  
    return isUpcoming
  })

  const completedTodos = (state.todos || []).filter(todo => todo.completed)

  const overdueTodos = (state.todos || []).filter(todo => {
    if (!todo.due_date || todo.completed) return false
  
    const now = new Date()
    const dueDate = new Date(todo.due_date)

    if (todo.due_time) {
      const [hours, minutes] = todo.due_time.split(':')
      dueDate.setHours(parseInt(hours), parseInt(minutes))
    } else {
      dueDate.setHours(23, 59, 59, 999)
    }

    return dueDate < now
  })

  const stats = {
    total: (state.todos || []).length,
    completed: completedTodos.length,
    pending: (state.todos || []).filter(todo => !todo.completed).length,
    overdue: overdueTodos.length,
    today: todayTodos.length,
    todayCompleted: todayTodos.filter(todo => todo.completed).length,
    upcoming: upcomingTodos.length
  }

  // Context value
  const value = {
    todos: state.todos || [],
    loading: state.loading,
    error: state.error,
    todayTodos,
    upcomingTodos,
    completedTodos,
    overdueTodos,
    stats,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    clearCompleted,
    clearAllTodos,
    fetchTodos
  }

  return (
    <TodoContext.Provider value={value}>
      {children}
    </TodoContext.Provider>
  )
}

// Custom hook
export const useTodos = () => {
  const context = useContext(TodoContext)
  if (!context) {
    throw new Error('useTodos must be used within TodoProvider')
  }
  return context
}

export default TodoContext