from rest_framework import viewsets, generics, filters, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.decorators import action
from django.db.models import Q
from django.utils import timezone
from datetime import date, timedelta
from .models import Todo
from .serializers import (
    TodoSerializer,
    TodoCreateSerializer,
    TodoUpdateSerializer,
    TodoStatsSerializer
)

class TodoViewSet(viewsets.ModelViewSet):
    """ViewSet برای مدیریت todos"""
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['completed', 'priority', 'category']
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'due_date', 'priority']
    ordering = ['-created_at']

    def get_queryset(self):
        return Todo.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.action == 'create':
            return TodoCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return TodoUpdateSerializer
        return TodoSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        
        todo_serializer = TodoSerializer(serializer.instance)
        return Response(todo_serializer.data, status=status.HTTP_201_CREATED)
    
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        
        if 'completed' in request.data:
            if request.data['completed'] and not instance.completed:
                instance.completed_at = timezone.now()
            elif not request.data['completed'] and instance.completed:
                instance.completed_at = None
        
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        output_serializer = TodoSerializer(instance)
        return Response(output_serializer.data)


class TodayTodosView(generics.ListAPIView):
    """View برای todos امروز"""
    serializer_class = TodoSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        today = date.today()
        return Todo.objects.filter(
            Q(user=self.request.user) &
            (Q(due_date=today) | Q(due_date__isnull=True))
        ).order_by('completed', 'priority', 'created_at')


class UpcomingTodosView(generics.ListAPIView):
    """View برای todos آینده"""
    serializer_class = TodoSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        today = date.today()
        return Todo.objects.filter(
            user=self.request.user,
            due_date__gt=today,
            completed=False
        ).order_by('due_date', 'priority')


class CompletedTodosView(generics.ListAPIView):
    """View برای todos انجام شده"""
    serializer_class = TodoSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Todo.objects.filter(
            user=self.request.user,
            completed=True
        ).order_by('-completed_at')


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def clear_completed(request):
    """حذف همه todos انجام شده"""
    count = Todo.objects.filter(
        user=request.user,
        completed=True
    ).count()

    Todo.objects.filter(
        user=request.user,
        completed=True
    ).delete()

    return Response({
        'message': f'{count} وظیفه انجام شده حذف شد'
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def todo_stats(request):
    """دریافت آمار todos"""
    todos = Todo.objects.filter(user=request.user)
    today = date.today()

    overdue_todos = todos.filter(
        completed=False,
        due_date__lt=today
    )

    stats = {
        'total': todos.count(),
        'completed': todos.filter(completed=True).count(),
        'pending': todos.filter(completed=False).count(),
        'overdue': overdue_todos.count(),
        'today': todos.filter(
            Q(due_date=today) | Q(due_date__isnull=True)
        ).count(),
        'upcoming': todos.filter(
            due_date__gt=today,
            completed=False
        ).count()
    }

    serializer = TodoStatsSerializer(stats)
    return Response(serializer.data)