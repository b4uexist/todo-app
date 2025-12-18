from django.contrib import admin
from .models import Todo

@admin.register(Todo)
class TodoAdmin(admin.ModelAdmin):
    list_display = ['title', 'user', 'category', 'priority', 'due_date', 'completed', 'created_at']
    list_filter = ['category', 'priority', 'completed', 'due_date']
    search_fields = ['title', 'description']
    readonly_fields = ['completed_at', 'created_at', 'updated_at']
    
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('user', 'title', 'description')
        }),
        ('جزئیات', {
            'fields': ('category', 'priority', 'due_date', 'due_time')
        }),
        ('وضعیت', {
            'fields': ('completed', 'completed_at')
        }),
        ('تاریخ‌ها', {
            'fields': ('created_at', 'updated_at'),
        })
    )