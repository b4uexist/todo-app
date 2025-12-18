import React, { useState } from 'react';
import { useTodos } from '../contexts/TodoContext.js';
import { toPersianDate, toRelativeDate, isValidDate, toPersianTime } from '../utils/dateUtils';
import { CheckCircleIcon, CalendarDaysIcon, FlagIcon, PencilIcon, TrashIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleIconSolid } from '@heroicons/react/24/solid';

const TodoCard = ({ todo, onEdit, showDate = false }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toggleTodo, deleteTodo } = useTodos();

  const handleToggle = async () => {
    try {
      await toggleTodo(todo.id);
    } catch (error) {
      console.error('Error toggling todo:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این وظیفه را حذف کنید؟')) {
      setIsDeleting(true);
      try {
        await deleteTodo(todo.id);
      } catch (error) {
        console.error('Error deleting todo:', error);
        setIsDeleting(false);
      }
    }
  };

  const getPriorityColor  = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/50';
      case 'low':
        return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/50';
      default:
        return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-700';
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case 'high':
        return 'بالا';
      case 'medium':
        return 'متوسط';
      case 'low':
        return 'پایین';
      default:
        return 'عادی';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      work: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-400',
      personal: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-400',
      health: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400',
      education: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-400',
      finance: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-400',
      other: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    };
    return colors[category] || colors.other;
  };

  const getCategoryText = (category) => {
    const categories = {
      work: 'کاری',
      personal: 'شخصی',
      health: 'سلامت',
      education: 'آموزش',
      finance: 'مالی',
      other: 'سایر'
    };
    return categories[category] || 'سایر';
  };

  const formatTime = (timeString) => {
    if (!timeString) return ''
    return toPersianTime(timeString)
  }

  // const formatDate = (dateString) => {
  //   if (!dateString || !isValidDate(dateString)) {
  //     return '';
  //   }
  //   return toPersianDate(dateString);
  // };

  const isOverdue = () => {
    if (!todo.due_date || todo.completed) return false;
    const today = new Date();
    const dueDate = new Date(todo.due_date);

    if (todo.due_time) {
     const [hours, minutes] = todo.due_time.split(':');
      dueDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      return dueDate < today;
    }
    
    dueDate.setHours(23, 59, 59, 999);

    return dueDate < today;
  };

  const isToday = () => {
    if (!todo.due_date) return false;
    const today = new Date();
    const dueDate = new Date(todo.due_date);
    return today.toDateString() === dueDate.toDateString();
  };

  const cardClasses = `
    bg-white dark:bg-gray-800 rounded-lg border transition-all duration-200 hover:shadow-md
    ${todo.completed ? 'border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-700'}
    ${isOverdue() ? 'border-red-200 dark:border-red-700 bg-red-50 dark:bg-red-900/20' : ''}
    ${isDeleting ? 'opacity-50 pointer-events-none' : ''}
  `;

  return (
    <div className={cardClasses}>
      <div className="p-4">
        <div className="flex items-start space-x-3 space-x-reverse">
          {/* چک باکس */}
          <button
            onClick={handleToggle}
            className="flex-shrink-0 mt-1"
            disabled={isDeleting}
          >
            {todo.completed ? (
              <CheckCircleIconSolid className="h-5 w-5 text-green-600 dark:text-green-400" />
            ) : (
              <CheckCircleIcon className="h-5 w-5 text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400 transition-colors" />
            )}
          </button>

          {/* محتوای اصلی */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {/* عنوان */}
                <h3
                  className={`text-sm font-medium cursor-pointer hover:text-violet-600 dark:hover:text-violet-400 transition-colors ${
                    todo.completed ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'
                  }`}
                  onClick={() => onEdit(todo)}
                >
                  {todo.title}
                </h3>

                {/* توضیحات */}
                {todo.description && (
                  <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                    {todo.description.length > 100 
                      ? todo.description.substring(0, 100) + '...' 
                      : todo.description}
                  </p>
                )}

                {/* متادیتا */}
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  {/* تاریخ و زمان */}
                  {(todo.due_date || todo.due_time) && (
                    <div className="flex items-center space-x-1 space-x-reverse">
                      <CalendarDaysIcon className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                      <span className="text-xs dark:text-white">
                          {todo.due_date && isValidDate(todo.due_date) && (
                          <span className= {isToday() ? 'text-violet-600 dark:text-violet-400' : ''}>
                            {showDate ? 
                              `${toRelativeDate(todo.due_date)} - ${toPersianDate(todo.due_date)}` 
                              : toRelativeDate(todo.due_date)
                            }
                          </span>
                        )}
                        {todo.due_time && (
                          <span className="mr-1">
                            ساعت {formatTime(todo.due_time)}
                          </span>
                        )}
                      </span>
                    </div>
                  )}

                  {/* اولویت */}
                  <span className={`flex items-center px-2 py-0.5 rounded-full ${getPriorityColor(todo.priority)}`}>
                    <FlagIcon className="h-3 w-3 ml-1" />
                    {getPriorityText(todo.priority)}
                  </span>

                  {/* دسته‌بندی */}
                  {todo.category && (
                    <span className={`px-2 py-0.5 rounded-full text-xs ${getCategoryColor(todo.category)}`}>
                      {getCategoryText(todo.category)}
                    </span>
                  )}

                  {/* نشانگر عقب افتاده */}
                  {isOverdue() && (
                    <span className="flex items-center text-red-600 dark:text-red-400">
                      <ExclamationTriangleIcon className="h-3.5 w-3.5 ml-1" />
                      عقب افتاده
                    </span>
                  )}
                </div>

              </div>

              {/* دکمه‌های اکشن */}
              <div className="flex items-center space-x-1 space-x-reverse mr-2">
                <button
                  onClick={() => onEdit(todo)}
                  className="p-1 text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                  disabled={isDeleting}
                >
                  <PencilIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  disabled={isDeleting}
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodoCard;