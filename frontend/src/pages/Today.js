import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTodos } from '../contexts/TodoContext.js';
import TodoCard from '../components/TodoCard.js';
import TodoModal from '../components/TodoModal.js';
import LoadingSpinner from '../components/LoadingSpinner.js';
import { toRelativeDate, toPersianDateFull } from '../utils/dateUtils';
import { PlusIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';

const Today = () => {
  const { searchQuery = '' } = useOutletContext();
  const { todayTodos, loading } = useTodos();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState(null);

  const filteredTodos = todayTodos.filter(todo => {
    if (!searchQuery || searchQuery.trim() === '') return true;
    
    const titleMatch = todo.title && todo.title.toLowerCase().includes(searchQuery.toLowerCase());
    const descriptionMatch = todo.description && todo.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    return titleMatch || descriptionMatch;
  });

  const handleEditTodo = (todo) => {
    setSelectedTodo(todo);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTodo(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* بخش نتایج جستجو */}
      {searchQuery && searchQuery.trim() !== '' && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 space-x-reverse">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-300 font-semibold text-sm">
                    {filteredTodos.length}
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  نتایج جستجو برای: "{searchQuery}"
                </h3>
                <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                  {filteredTodos.length === 0 
                    ? 'هیچ وظیفه‌ای یافت نشد' 
                    : `${filteredTodos.length} وظیفه یافت شد`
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
          <CalendarDaysIcon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">وظایف امروز</h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">
               {toPersianDateFull(new Date())} ({toRelativeDate(new Date())})
              </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors"
        >
          <PlusIcon className="h-5 w-5 ml-2" />
          وظیفه جدید
        </button>
      </div>

      {/* آمار سریع */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    {filteredTodos.length}
                  </span>
                </div>
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {searchQuery ? 'نتایج جستجو' : 'کل وظایف امروز'}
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
                    {filteredTodos.filter(todo => todo.completed).length}
                  </span>
                </div>
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    انجام شده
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
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                  <span className="text-red-600 dark:text-red-400 font-semibold">
                    {filteredTodos.filter(todo => !todo.completed).length}
                  </span>
                </div>
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    باقی مانده
                  </dt>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* لیست وظایف */}
      <div className="space-y-4">
        {filteredTodos.length === 0 ? (
          <div className="text-center py-12">
            <CalendarDaysIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              {searchQuery ? 'وظیفه‌ای یافت نشد' : 'هیچ وظیفه‌ای برای امروز ندارید'}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchQuery ? 'عبارت جستجوی دیگری امتحان کنید' : 'وظیفه جدید اضافه کنید'}
            </p>
            {!searchQuery && (
              <div className="mt-6">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                >
                  <PlusIcon className="h-5 w-5 ml-2" />
                  اولین وظیفه را اضافه کنید
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredTodos.map((todo) => (
              <TodoCard
                key={todo.id}
                todo={todo}
                onEdit={handleEditTodo}
              />
            ))}
          </div>
        )}
      </div>

      {/* مودال وظیفه */}
      <TodoModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        todo={selectedTodo}
      />
    </div>
  );
};

export default Today;
