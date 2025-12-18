from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import login, logout
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode
from django.utils.encoding import force_str
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from django.core.mail import send_mail
from django.utils.crypto import get_random_string
from django.conf import settings
from .models import User
from .serializers import (
    UserSerializer, 
    RegisterSerializer, 
    LoginSerializer,
    ChangePasswordSerializer,
    ProfileUpdateSerializer
)

class VerifyTokenView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """بررسی اعتبار توکن"""
        return Response({"valid": True}, status=status.HTTP_200_OK)


class RegisterView(generics.CreateAPIView):
    """View برای ثبت نام کاربر جدید"""
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]
    
    def create(self, request, *args, **kwargs):
        print("=== Register Request ===")
        print("Data:", request.data)

        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print("Validation errors:", serializer.errors)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        user = serializer.save()
        print("User created:", user.email)
        
        # ایجاد توکن برای کاربر جدید
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': {'id': user.id, 'email': user.email, 'first_name': user.first_name, 'last_name': user.last_name },
            'tokens': {'refresh': str(refresh), 'access': str(refresh.access_token) }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """View برای ورود کاربر"""
    permission_classes = [AllowAny]
    serializer_class = LoginSerializer
    
    def post(self, request):
        serializer = self.serializer_class(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        
        user = serializer.validated_data['user']
        login(request, user)
        
        # ایجاد توکن
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {'refresh': str(refresh), 'access': str(refresh.access_token) },
            'message': 'ورود موفقیت آمیز بود'
        })


class LogoutView(APIView):
    """View برای خروج کاربر"""  
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh_token')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            
            logout(request)
            
            return Response({
                'message': 'خروج موفقیت آمیز بود'
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': 'خطا در خروج از سیستم'
            }, status=status.HTTP_400_BAD_REQUEST)


class UpdateProfileView(generics.UpdateAPIView):
    """View برای به‌روزرسانی پروفایل کاربر"""
    permission_classes = [IsAuthenticated]
    serializer_class = ProfileUpdateSerializer
    
    def get_object(self):
        return self.request.user
    
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', True)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        
        if serializer.is_valid():
            self.perform_update(serializer)
            return Response({
                'user': UserSerializer(instance).data,
                'message': 'پروفایل با موفقیت به‌روزرسانی شد'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(generics.RetrieveUpdateAPIView):
    """View برای مشاهده و ویرایش پروفایل"""
    
    serializer_class = ProfileUpdateSerializer
    permission_classes = [IsAuthenticated]
    
    def get_object(self):
        return self.request.user
    
    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(
            instance, 
            data=request.data, 
            partial=partial
        )
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        
        return Response({
            'user': UserSerializer(instance).data,
            'message': 'پروفایل با موفقیت به‌روزرسانی شد'
        })


class ChangePasswordView(APIView):
    """View برای تغییر رمز عبور"""
    
    permission_classes = [IsAuthenticated]
    serializer_class = ChangePasswordSerializer
    
    def post(self, request):
        serializer = self.serializer_class(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        return Response({
            'message': 'رمز عبور با موفقیت تغییر یافت'
        })


class DeleteAccountView(APIView):
    """View برای حذف حساب کاربری"""
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        try:
            user = request.user

            if hasattr(user, 'todos'):
                user.todos.all().delete()
            
            user.delete()
            
            return Response(
                {'message': 'حساب کاربری با موفقیت حذف شد'},
                status=status.HTTP_204_NO_CONTENT
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def check_auth_status(request):
    """بررسی وضعیت احراز هویت"""
    return Response({
        'is_authenticated': True,
        'user': UserSerializer(request.user).data
    })
