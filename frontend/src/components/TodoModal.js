import React, { useState, useEffect } from 'react'
import { useTodos } from '../contexts/TodoContext.js'
import { XMarkIcon, CalendarDaysIcon, ClockIcon, FlagIcon, TagIcon } from '@heroicons/react/24/outline'
import DatePicker from "react-multi-date-picker"
import persian from "react-date-object/calendars/persian"
import persian_fa from "react-date-object/locales/persian_fa"
import "react-multi-date-picker/styles/colors/purple.css"

const TodoModal = ({ isOpen, onClose, todo = null }) => {
  const { addTodo, updateTodo } = useTodos()
  const [loading, setLoading] = useState(false)

  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [formData, setFormData] = useState({
    title: todo?.title || '',
    description: todo?.description || '',
    due_date: todo?.due_date || getCurrentDate(),
    due_time: todo?.due_time || '',
    priority: todo?.priority || 'medium',
    category: todo?.category || 'other',
    completed: todo?.completed || false
  })

  useEffect(() => {
    if (todo) {
      setFormData({
        title: todo.title || '',
        description: todo.description || '',
        due_date: todo.due_date || getCurrentDate(),
        due_time: todo.due_time || '',
        priority: todo.priority || 'medium',
        category: todo.category || 'other',
        completed: todo.completed || false
      })
    } else {
      setFormData({
        title: '',
        description: '',
        due_date: getCurrentDate(), 
        due_time: '',
        priority: 'medium',
        category: 'other',
        completed: false
      })
    }
  }, [todo, isOpen])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title.trim()) {
      alert('لطفاً عنوان وظیفه را وارد کنید');
      return;
    }

    setLoading(true)

    try {
      const cleanedData = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        due_date: formData.due_date || null,
        due_time: formData.due_time || null,
        category: formData.category || '',
      }

      if (todo) {
        await updateTodo(todo.id, cleanedData)
      } else {
        await addTodo(cleanedData)
      }

      onClose()
    } catch (error) {
      console.error('Error saving todo:', error)
      alert('خطا در ذخیره وظیفه. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleDateChange = (date) => {
    if (date) {
      const gregorianDate = date.toDate()
      const year = gregorianDate.getFullYear()
      const month = String(gregorianDate.getMonth() + 1).padStart(2, '0')
      const day = String(gregorianDate.getDate()).padStart(2, '0')
      const formattedDate = `${year}-${month}-${day}`
        
      handleInputChange('due_date', formattedDate)
    }
  }

  const categories = [
    { value: 'work', label: 'کاری' },
    { value: 'personal', label: 'شخصی' },
    { value: 'health', label: 'سلامت' },
    { value: 'education', label: 'آموزش' },
    { value: 'finance', label: 'مالی' },
    { value: 'other', label: 'سایر' }
  ]

  const priorities = [
    { value: 'low', label: 'پایین', color: 'text-green-600' },
    { value: 'medium', label: 'متوسط', color: 'text-yellow-600' },
    { value: 'high', label: 'بالا', color: 'text-red-600' }
  ]

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" dir="rtl">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 dark:bg-gray-900 bg-opacity-75 dark:bg-opacity-75 transition-opacity" onClick={onClose} />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-right overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit} className="w-full">
            {/* هدر مدال*/}
            <div className="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                  {todo ? 'ویرایش وظیفه' : 'افزودن وظیفه جدید'}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-white dark:bg-gray-800 rounded-md p-2 inline-flex items-center justify-center text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4 max-h-96 overflow-y-auto">
                {/* عنوان وظیفه*/}
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    عنوان *
                  </label>
                  <input
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 dark:focus:ring-violet-400 focus:border-violet-500 dark:focus:border-violet-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    placeholder="عنوان وظیفه را وارد کنید"
                    required
                  />
                </div>

                {/* توضیحات*/}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    توضیحات
                  </label>
                  <textarea
                    id="description"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 dark:focus:ring-violet-400 focus:border-violet-500 dark:focus:border-violet-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    placeholder="جزئیات وظیفه را وارد کنید"
                  />
                </div>

                {/* تاریخ و زمان  */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      <CalendarDaysIcon className="h-4 w-4 inline ml-1" />
                      تاریخ
                    </label>
                      <DatePicker
                        calendar={persian}
                        locale={persian_fa}
                        value={formData.due_date ? new Date(formData.due_date) : new Date()}
                        onChange={handleDateChange}
                        format="YYYY/MM/DD"
                        containerClassName="w-full"
                        inputClass="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 dark:focus:ring-violet-400 focus:border-violet-500 dark:focus:border-violet-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        calendarPosition="bottom-right"
                        className="purple"
                      />
                  </div>

                  <div>
                    <label htmlFor="dueTime" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      <ClockIcon className="h-4 w-4 inline ml-1" />
                      ساعت
                    </label>
                    <input
                      type="time"
                      id="dueTime"
                      value={formData.due_time}
                      onChange={(e) => handleInputChange('due_time', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 dark:focus:ring-violet-400 focus:border-violet-500 dark:focus:border-violet-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* اولویت و دسته بندی */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      <FlagIcon className="h-4 w-4 inline ml-1" />
                      اولویت
                    </label>
                    <select
                      id="priority"
                      value={formData.priority}
                      onChange={(e) => handleInputChange('priority', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 dark:focus:ring-violet-400 focus:border-violet-500 dark:focus:border-violet-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      {priorities.map((priority) => (
                        <option key={priority.value} value={priority.value}>
                          {priority.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      <TagIcon className="h-4 w-4 inline ml-1" />
                      دسته‌بندی
                    </label>
                    <select
                      id="category"
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-violet-500 dark:focus:ring-violet-400 focus:border-violet-500 dark:focus:border-violet-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="">انتخاب دسته‌بندی</option>
                      {categories.map((category) => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>
            </div>

            {/* فوتر فرم*/}
            <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading || !formData.title.trim()}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-violet-600 dark:bg-violet-500 text-base font-medium text-white hover:bg-violet-700 dark:hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 dark:focus:ring-offset-gray-800 dark:focus:ring-violet-400 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'در حال ذخیره...' : (todo ? 'ویرایش' : 'افزودن')}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 dark:focus:ring-offset-gray-800 dark:focus:ring-violet-400 sm:mt-0 sm:mr-3 sm:w-auto sm:text-sm"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default TodoModal
