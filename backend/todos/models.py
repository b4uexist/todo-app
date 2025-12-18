from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Todo(models.Model):
    PRIORITY_CHOICES = [
        ('low', 'کم'),
        ('medium', 'متوسط'),
        ('high', 'زیاد'),
    ]
    
    CATEGORY_CHOICES = [
        ('work', 'کاری'),
        ('personal', 'شخصی'),
        ('finance', 'مالی'),
        ('health', 'سلامت'),
        ('education', 'آموزش'),
        ('other', 'سایر'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='todos', verbose_name='کاربر')
    title = models.CharField('عنوان', max_length=200)
    description = models.TextField('توضیحات', blank=True, null=True)
    category = models.CharField('دسته‌بندی', max_length=20, choices=CATEGORY_CHOICES, default='other', blank=True, null=True)
    priority = models.CharField('اولویت', max_length=10, choices=PRIORITY_CHOICES, default='medium')
    due_date = models.DateField('تاریخ انجام', null=True, blank=True)
    due_time = models.TimeField('ساعت انجام', null=True, blank=True)
    completed = models.BooleanField('انجام شده', default=False)
    completed_at = models.DateTimeField('زمان تکمیل', null=True, blank=True)
    created_at = models.DateTimeField('تاریخ ایجاد', auto_now_add=True)
    updated_at = models.DateTimeField('آخرین به‌روزرسانی', auto_now=True)
    
    class Meta:
        verbose_name = 'وظیفه'
        verbose_name_plural = 'وظایف'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title