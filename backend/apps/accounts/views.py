"""OTP auth endpoints.

Flow (mirrors the frontend seam exactly):
  POST /api/auth/request-otp/   {phone}            → issue code (stub: 1234)
  POST /api/auth/verify-otp/    {phone, code}      → login session
  POST /api/auth/signup/        {firstName, lastName, phone, code}
                                                    → create + login session
  POST /api/auth/logout/        → end session
  GET  /api/auth/me/            → current account or null
  PATCH /api/auth/me/           {firstName, lastName} → update own profile
"""

from django.contrib.auth import login as auth_login, logout as auth_logout
from django.db import transaction
from rest_framework import status
from rest_framework.authentication import SessionAuthentication
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Account, OtpCode
from .serializers import (
    AccountSerializer,
    PhoneSerializer,
    SignUpSerializer,
    VerifyOtpSerializer,
)


class SafeSessionAuth(SessionAuthentication):
    """Session auth without CSRF enforcement for these endpoints.

    The React app runs on a different origin; the CSRF token does not
    travel there. Every mutating endpoint below either verifies a fresh
    OTP or is owner-scoped, so CSRF protection adds nothing.
    """

    def enforce_csrf(self, request):
        return


def _login(request, account):
    """Fresh session for the account — invalidates any previous one."""
    auth_logout(request)
    request.session.flush()
    auth_login(request, account, backend="apps.accounts.backends.PhoneAuthBackend")


@api_view(["GET", "PATCH"])
def me(request):
    user = request.user
    if user.is_authenticated and isinstance(user, Account):
        if request.method == "PATCH":
            first = request.data.get("firstName")
            last = request.data.get("lastName")
            if first is None and last is None:
                return Response(
                    {"error": "هیچ فیلدی برای تغییر ارسال نشده است."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if first is not None:
                first = str(first).strip()
                if not first or len(first) > 50:
                    return Response(
                        {"error": "نام باید بین ۱ تا ۵۰ نویسه باشد."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                user.first_name = first
            if last is not None:
                last = str(last).strip()
                if len(last) > 50:
                    return Response(
                        {"error": "نام خانوادگی حداکثر ۵۰ نویسه است."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                user.last_name = last
            user.save(update_fields=["first_name", "last_name"])
        return Response({"user": AccountSerializer(user).data})
    if request.method == "GET":
        return Response({"user": None})
    return Response(
        {"error": "برای ویرایش پروفایل اول وارد شو."},
        status=status.HTTP_401_UNAUTHORIZED,
    )


@api_view(["POST"])
def request_otp(request):
    ser = PhoneSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    phone = ser.validated_data["phone"]
    OtpCode.issue(phone)
    # TODO: send SMS via real provider here.
    return Response(
        {
            "ok": True,
            "message": "کد تأیید ارسال شد.",
            # dev convenience so the UI can show the fixed code:
            "debugCode": "1234",
        }
    )


@api_view(["POST"])
def verify_otp(request):
    ser = VerifyOtpSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    phone = ser.validated_data["phone"]
    code = ser.validated_data["code"].strip()

    account = Account.objects.filter(phone=phone).first()
    if account is None:
        return Response(
            {"ok": False, "error": "حسابی با این شماره پیدا نشد."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if not account.is_active:
        return Response(
            {"ok": False, "error": "این حساب غیرفعال شده است."},
            status=status.HTTP_403_FORBIDDEN,
        )

    otp = (
        OtpCode.objects.filter(phone=phone, code=code)
        .order_by("-created_at")
        .first()
    )
    if otp is None or not otp.is_valid:
        return Response(
            {"ok": False, "error": "کد تأیید درست نیست."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    with transaction.atomic():
        otp.consumed = True
        otp.save(update_fields=["consumed"])
        _login(request, account)

    return Response({"ok": True, "user": AccountSerializer(account).data})


@api_view(["POST"])
def signup(request):
    ser = SignUpSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    phone = ser.validated_data["phone"]

    if Account.objects.filter(phone=phone).exists():
        return Response(
            {"ok": False, "error": "این شماره قبلاً ثبت نام کرده است."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    code = request.data.get("code", "").strip()
    otp = (
        OtpCode.objects.filter(phone=phone, code=code)
        .order_by("-created_at")
        .first()
    )
    if otp is None or not otp.is_valid:
        return Response(
            {"ok": False, "error": "کد تأیید درست نیست."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    with transaction.atomic():
        otp.consumed = True
        otp.save(update_fields=["consumed"])
        account = Account.objects.create(
            phone=phone,
            first_name=ser.validated_data["firstName"],
            last_name=ser.validated_data.get("lastName", ""),
        )
        _login(request, account)

    return Response(
        {"ok": True, "user": AccountSerializer(account).data},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
def logout(request):
    auth_logout(request)
    return Response({"ok": True})
