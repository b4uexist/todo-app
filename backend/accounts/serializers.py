from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User
from django.contrib.auth import get_user_model

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    """سریالایزر برای نمایش اطلاعات کاربر"""
    class Meta:
        model = User
        fields = (
            'id', 'email', 'first_name', 'last_name', 
            'phone','address', 'is_verified', 'date_joined'
        )
        read_only_fields = ('id', 'is_verified', 'date_joined')


class RegisterSerializer(serializers.ModelSerializer):
    """سریالایزر برای ثبت نام کاربر جدید"""
    password = serializers.CharField(write_only=True, required=True, min_length=8)
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ('email', 'password', 'password2', 'first_name', 'last_name')
        extra_kwargs = {
            'first_name': {'required': True},
            'last_name': {'required': True}
        }

    def validate(self, attrs):
        """بررسی تطابق رمز عبور"""
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "رمزهای عبور مطابقت ندارند."})
        return attrs

    def create(self, validated_data):
        """ایجاد کاربر جدید"""
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class LoginSerializer(serializers.Serializer):
    """سریالایزر برای ورود کاربر"""
    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True, style={'input_type': 'password'} )

    def validate(self, attrs):
        """احراز هویت کاربر"""
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            user = authenticate(
                request=self.context.get('request'),
                username=email,
                password=password
            )

            if not user:
                raise serializers.ValidationError(
                    'ایمیل یا رمز عبور اشتباه است',
                    code='authentication'
                )

            if not user.is_active:
                raise serializers.ValidationError(
                    'حساب کاربری غیرفعال است',
                    code='inactive'
                )

        attrs['user'] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    """سریالایزر برای تغییر رمز عبور"""
    old_password = serializers.CharField(required=True, write_only=True, style={'input_type': 'password'} )
    new_password = serializers.CharField(required=True, write_only=True, validators=[validate_password], style={'input_type': 'password'} )
    new_password2 = serializers.CharField(required=True, write_only=True, style={'input_type': 'password'} )

    def validate(self, attrs):
        """بررسی رمز عبور فعلی و تطابق رمز جدید"""
        user = self.context['request'].user
        
        if not user.check_password(attrs['old_password']):
            raise serializers.ValidationError({
                "old_password": "رمز عبور فعلی اشتباه است"
            })
        
        if attrs['new_password'] != attrs['new_password2']:
            raise serializers.ValidationError({
                "new_password": "رمز عبور جدید و تکرار آن یکسان نیستند"
            })
        
        return attrs


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """سریالایزر برای به‌روزرسانی پروفایل"""
    email = serializers.EmailField(read_only=True)
    
    class Meta:
        model = User
        fields = ('email', 'first_name', 'last_name', 'phone', 'address')
