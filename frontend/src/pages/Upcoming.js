import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTodos } from '../contexts/TodoContext.js';
import TodoCard from '../components/TodoCard.js';
import TodoModal from '../components/TodoModal.js';
import LoadingSpinner from '../components/LoadingSpinner.js';
import { PlusIcon, ClockIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';
import { toRelativeDate, isValidDate } from '../utils/dateUtils';

const Upcoming = () => {
  const { searchQuery = '' } = useOutletContext();
  const { upcomingTodos, loading } = useTodos();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState(null);

  const isNotToday = (dateString) => {
    if (!dateString) return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const date = new Date(dateString);
    date.setHours(0, 0, 0, 0);
    
    return date.getTime() > today.getTime();
  };

  const filteredTodos = upcomingTodos.filter(todo => {
    if (!isNotToday(todo.due_date)) return false;
    
    if (!searchQuery || searchQuery.trim() === '') return true;

    const titleMatch = todo.title && todo.title.toLowerCase().includes(searchQuery.toLowerCase());
    const descriptionMatch = todo.description && todo.description.toLowerCase().includes(searchQuery.toLowerCase());

    return titleMatch || descriptionMatch;
  });

  // گروه‌بندی وظایف بر اساس تاریخ
  const groupedTodos = filteredTodos.reduce((groups, todo) => {

    try {
      const date = new Date(todo.due_date);
      if (isNaN(date.getTime())) {
        console.warn('Invalid date for todo:', todo.id, todo.due_date);
        return groups;
      }

      const dateKey = date.toDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(todo);
    } catch (error) {
      console.error('Error processing date for todo:', todo.id, error);
    }

    return groups;
  }, {});

  const handleEditTodo = (todo) => {
    setSelectedTodo(todo);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTodo(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'بدون تاریخ';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'تاریخ نامعتبر';
      }
      
      if (!isValidDate(dateString)) {
        return 'تاریخ نامعتبر';
      }
      
      const relativeDate = toRelativeDate(dateString);
      
      if (['امروز', 'فردا', 'پس‌فردا'].includes(relativeDate)) {
        return relativeDate;
      }
      
      return relativeDate;
    } catch (error) {
      console.error('Error formatting date:', dateString, error);
      return 'تاریخ نامعتبر';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  const sortedDates = Object.keys(groupedTodos).sort((a, b) => {
    const dateA = new Date(a);
    const dateB = new Date(b);
    return dateA - dateB;
  });

  return (
    <div className="space-y-6">
      {/* بخش نتایج جستجو */}
      {searchQuery && searchQuery.trim() !== '' && (
        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 space-x-reverse">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-orange-100 dark:bg-orange-800 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 dark:text-orange-300 font-semibold text-sm">
                    {filteredTodos.length}
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-orange-800 dark:text-orange-200">
                  نتایج جستجو برای: "{searchQuery}"
                </h3>
                <p className="text-xs text-orange-600 dark:text-orange-300 mt-1">
                  {filteredTodos.length === 0
                    ? 'هیچ وظیفه آینده‌ای یافت نشد'
                    : `${filteredTodos.length} وظیفه آینده یافت شد`
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* هدر صفحه */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 space-x-reverse">
          <ClockIcon className="h-8 w-8 text-orange-600 dark:text-orange-400" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">وظایف آینده</h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              وظایف برنامه‌ریزی شده برای روزهای آینده
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 dark:focus:ring-orange-400 transition-colors"
        >
          <PlusIcon className="h-5 w-5 ml-2" />
          وظیفه جدید
        </button>
      </div>

      {/* آمار سریع */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 dark:text-orange-400 font-semibold">
                    {filteredTodos.length}
                  </span>
                </div>
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {searchQuery ? 'نتایج جستجو' : 'کل وظایف آینده'}
                  </dt>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <span className="text-green-600 dark:text-green-400 font-semibold">
                    {sortedDates.length}
                  </span>
                </div>
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    روزهای برنامه‌ریزی شده
                  </dt>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* لیست وظایف گروه‌بندی شده */}
      {filteredTodos.length === 0 ? (
        <div className="text-center py-12">
          <ClockIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            {searchQuery ? 'وظیفه‌ای یافت نشد' : 'هیچ وظیفه آینده‌ای ندارید'}
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {searchQuery ? 'عبارت جستجوی دیگری را امتحان کنید' : 'با افزودن وظایف جدید، برنامه‌ریزی کنید'}
          </p>
          {!searchQuery && (
            <div className="mt-6">
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 dark:focus:ring-orange-400"
              >
                <PlusIcon className="h-5 w-5 ml-2" />
                افزودن وظیفه
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map(date => (
            <div key={date}>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                <CalendarDaysIcon className="h-5 w-5 ml-2 text-orange-500" />
                {formatDate(date)}
                <span className="mr-2 text-sm text-gray-500 dark:text-gray-400">
                  ({groupedTodos[date].length} وظیفه)
                </span>
              </h2>
              <div className="space-y-3">
                {groupedTodos[date].map(todo => (
                  <TodoCard
                    key={todo.id}
                    todo={todo}
                    onEdit={handleEditTodo}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* مودال وظیفه */}
      <TodoModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        todo={selectedTodo}
      />
    </div>
  );
};

export default Upcoming;
