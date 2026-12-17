from django.urls import path

from . import views

urlpatterns = [
    path("request-otp/", views.request_otp, name="auth-request-otp"),
    path("verify-otp/", views.verify_otp, name="auth-verify-otp"),
    path("signup/", views.signup, name="auth-signup"),
    path("logout/", views.logout, name="auth-logout"),
    path("me/", views.me, name="auth-me"),
]
