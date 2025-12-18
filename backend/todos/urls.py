from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    TodoViewSet,
    TodayTodosView,
    UpcomingTodosView,
    CompletedTodosView,
    todo_stats,
    clear_completed
)

app_name = 'todos'

router = DefaultRouter()
router.register(r'', TodoViewSet, basename='todo')

urlpatterns = [
    # ViewSet URLs
    path('', include(router.urls)),
    
    # Custom views
    path('today/', TodayTodosView.as_view(), name='today_todos'),
    path('upcoming/', UpcomingTodosView.as_view(), name='upcoming_todos'),
    path('completed/', CompletedTodosView.as_view(), name='completed_todos'),
    path('stats/', todo_stats, name='todo_stats'),
    path('clear-completed/', clear_completed, name='clear_completed'),
]
