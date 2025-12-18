from rest_framework import serializers
from .models import Todo
        
class TodoSerializer(serializers.ModelSerializer):
    """سریالایزر برای نمایش Todo"""
    user_email = serializers.EmailField(source='user.email', read_only=True)
    user_name = serializers.SerializerMethodField()
    is_overdue = serializers.SerializerMethodField()

    class Meta:
        model = Todo
        fields = (
            'id', 'title', 'description', 'priority', 'category',
            'due_date', 'due_time', 'completed', 'completed_at',
            'created_at', 'updated_at', 'user_email', 
            'user_name', 'is_overdue'
        )
        read_only_fields = ('id', 'completed_at', 'created_at', 'updated_at')

    def get_user_name(self, obj):
        """دریافت نام کامل کاربر"""
        return f"{obj.user.first_name} {obj.user.last_name}"

    def get_is_overdue(self, obj):
        """بررسی گذشت موعد مقرر"""
        from django.utils import timezone
        
        if obj.completed or not obj.due_date:
            return False

        now = timezone.now()
        due_datetime = timezone.make_aware(
            timezone.datetime.combine(
                obj.due_date,
                obj.due_time or timezone.datetime.min.time()
            )
        )

        return now > due_datetime


class TodoCreateSerializer(serializers.ModelSerializer):
    """سریالایزر برای ایجاد Todo جدید"""
    
    class Meta:
        model = Todo
        fields = ('title', 'description', 'priority', 'category', 
                  'due_date', 'due_time')

    def validate_due_date(self, value):
        """اطمینان از اینکه تاریخ سررسید در گذشته نباشد"""
        from django.utils import timezone

        if value and value < timezone.now().date():
            raise serializers.ValidationError(
                "تاریخ سررسید نمی‌تواند در گذشته باشد"
            )
        return value
    
    def create(self, validated_data):
        todo = Todo.objects.create(**validated_data)
        return todo

class TodoUpdateSerializer(serializers.ModelSerializer):
    """سریالایزر برای به‌روزرسانی Todo"""

    class Meta:
        model = Todo
        fields = (
            'title', 'description', 'priority', 'category',
            'due_date', 'due_time', 'completed'
        )

    def validate_completed(self, value):
        """به‌روزرسانی completed_at هنگام تکمیل"""
        from django.utils import timezone

        if value and not self.instance.completed:
            self.instance.completed_at = timezone.now()
        elif not value and self.instance.completed:
            self.instance.completed_at = None

        return value
    
    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


class TodoStatsSerializer(serializers.Serializer):
    """سریالایزر برای آمار todos"""
    total = serializers.IntegerField()
    completed = serializers.IntegerField()
    pending = serializers.IntegerField()
    overdue = serializers.IntegerField()
    today = serializers.IntegerField()
    upcoming = serializers.IntegerField()