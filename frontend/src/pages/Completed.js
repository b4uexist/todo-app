import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTodos } from '../contexts/TodoContext.js';
import TodoCard from '../components/TodoCard.js';
import TodoModal from '../components/TodoModal.js';
import LoadingSpinner from '../components/LoadingSpinner.js';
import { CheckCircleIcon, TrashIcon } from '@heroicons/react/24/outline';

const Completed = () => {
  const { searchQuery = '' } = useOutletContext();
  const { completedTodos, loading, clearCompleted } = useTodos();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const filteredTodos = completedTodos.filter(todo => {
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

  const handleClearCompleted = () => {
    clearCompleted();
    setShowConfirmDialog(false);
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
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 space-x-reverse">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                  <span className="text-green-600 dark:text-green-300 font-semibold text-sm">
                    {filteredTodos.length}
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-green-800 dark:text-green-200">
                  نتایج جستجو برای: "{searchQuery}"
                </h3>
                <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                  {filteredTodos.length === 0 
                    ? 'هیچ وظیفه انجام شده‌ای یافت نشد' 
                    : `${filteredTodos.length} وظیفه انجام شده یافت شد`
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
          <CheckCircleIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">وظایف انجام شده</h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              وظایف تکمیل شده شما
            </p>
          </div>
        </div>

        {completedTodos.length > 0 && (
          <button
            onClick={() => setShowConfirmDialog(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-red-400 transition-colors"
          >
            <TrashIcon className="h-5 w-5 ml-2" />
            پاک کردن همه
          </button>
        )}
      </div>

      {/* آمار سریع */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <span className="text-green-600 dark:text-green-400 font-semibold">
                    {filteredTodos.length}
                  </span>
                </div>
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {searchQuery ? 'نتایج جستجو' : 'کل وظایف انجام شده'}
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
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    {filteredTodos.filter(todo => {
                      const completedDate = new Date(todo.completedAt);
                      const today = new Date();
                      return completedDate.toDateString() === today.toDateString();
                    }).length}
                  </span>
                </div>
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    انجام شده امروز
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
            <CheckCircleIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              {searchQuery ? 'وظیفه‌ای یافت نشد' : 'هنوز وظیفه‌ای انجام نداده‌اید'}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchQuery ? 'عبارت جستجوی دیگری امتحان کنید' : 'وظایف خود را تکمیل کنید تا اینجا نمایش داده شوند'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredTodos
              .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
              .map((todo) => (
                <TodoCard
                  key={todo.id}
                  todo={todo}
                  onEdit={handleEditTodo}
                />
              ))}
          </div>
        )}
      </div>

      {/* دیالوگ تایید پاک کردن */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 dark:bg-gray-900 bg-opacity-75 dark:bg-opacity-75 transition-opacity" />

            <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-right overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900 sm:mx-0 sm:h-10 sm:w-10">
                    <TrashIcon className="h-6 w-6 text-red-600 dark:text-red-400" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:mr-4 sm:text-right">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">
                      پاک کردن همه وظایف انجام شده
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500 dark:text-gray-300">
                        آیا مطمئن هستید که می‌خواهید همه وظایف انجام شده را پاک کنید؟ این عمل قابل برگشت نیست.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={handleClearCompleted}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 dark:bg-red-500 text-base font-medium text-white hover:bg-red-700 dark:hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-red-400 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  پاک کردن
                </button>
                <button
                  type="button"
                  onClick={() => setShowConfirmDialog(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-blue-400 sm:mt-0 sm:mr-3 sm:w-auto sm:text-sm"
                >
                  انصراف
                </button>
              </div>
            </div>
          </div>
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

export default Completed;
