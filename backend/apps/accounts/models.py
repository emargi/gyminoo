"""Phone-number accounts for Gymino (no password: OTP only)."""

from datetime import timedelta

from django.conf import settings
from django.contrib.auth.base_user import AbstractBaseUser
from django.contrib.auth.hashers import make_password
from django.db import models
from django.utils import timezone


def normalize_phone(raw: str) -> str:
    """09123456789 · ۰۹۱۲۳۴۵۶۷۸۹ · +98 912 345 6789 → 09123456789."""
    fa = "۰۱۲۳۴۵۶۷۸۹"
    ar = "٠١٢٣٤٥٦٧٨٩"
    digits = ""
    for ch in raw:
        if ch.isdigit():
            digits += ch
        elif ch in fa:
            digits += str(fa.index(ch))
        elif ch in ar:
            digits += str(ar.index(ch))
    if digits.startswith("0098"):
        digits = "0" + digits[4:]
    elif digits.startswith("98") and len(digits) == 12:
        digits = "0" + digits[2:]
    elif digits.startswith("9") and len(digits) == 10:
        digits = "0" + digits
    return digits


def is_valid_phone(phone: str) -> bool:
    return len(phone) == 11 and phone.startswith("09") and phone.isdigit()


class AccountManager(models.Manager):
    """django.contrib.auth expects the user manager to expose
    get_by_natural_key (used by ModelBackend.authenticate) and
    create_superuser (used by the createsuperuser command)."""

    def get_by_natural_key(self, phone):
        return self.get(phone=phone)

    def create_superuser(self, phone, password=None, **extra_fields):
        """The admin panel account. The app itself is OTP-only; the
        password here is just what the admin login form needs."""
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        if extra_fields.get("is_staff") is not True or extra_fields.get(
            "is_superuser"
        ) is not True:
            raise ValueError("Superuser must have is_staff=True and is_superuser=True.")
        if not phone or not phone.startswith("09") or len(phone) != 11:
            raise ValueError("Superuser mobile must be a valid Iranian number.")
        return self.create(phone=phone, password=password or "!", **extra_fields)


class Account(AbstractBaseUser):
    """AbstractBaseUser provides is_anonymous and get_session_auth_hash,
    which django.contrib.auth.login() requires."""

    objects = AccountManager()

    # OTP-only account: the password column exists (AbstractBaseUser
    # needs it) but is never used.
    password = models.CharField(max_length=128, default="!")

    phone = models.CharField(
        max_length=11, unique=True, db_index=True, verbose_name="موبایل"
    )
    first_name = models.CharField(max_length=80, verbose_name="نام")
    last_name = models.CharField(
        max_length=80, blank=True, verbose_name="نام خانوادگی"
    )
    is_active = models.BooleanField(default=True, verbose_name="فعال")
    is_staff = models.BooleanField(default=False, verbose_name="کارمند")
    is_superuser = models.BooleanField(default=False, verbose_name="ابرکاربر")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ساخت")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="آخرین تغییر")

    class Meta:
        verbose_name = "حساب کاربری"
        verbose_name_plural = "حساب‌های کاربری"
        ordering = ["-created_at"]

    # AbstractBaseUser plumbing: phone is the unique identifier
    USERNAME_FIELD = "phone"
    EMAIL_FIELD = None
    REQUIRED_FIELDS: list = []

    # Permission API the admin checks.
    def has_perm(self, perm, obj=None):
        return self.is_superuser

    def has_module_perms(self, app_label):
        return self.is_superuser

    def __str__(self) -> str:
        return f"{self.first_name} {self.last_name}".strip() + f" · {self.phone}"

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()


class OtpCode(models.Model):
    """One OTP request per phone. Code is the fixed stub for now."""

    phone = models.CharField(max_length=11, db_index=True, verbose_name="موبایل")
    code = models.CharField(max_length=8, verbose_name="کد")
    expires_at = models.DateTimeField(verbose_name="انقضا")
    consumed = models.BooleanField(default=False, verbose_name="استفاده‌شده")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="ارسال")

    class Meta:
        verbose_name = "کد تأیید"
        verbose_name_plural = "کدهای تأیید"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.phone} · {self.code}"

    @property
    def is_valid(self) -> bool:
        return (
            not self.consumed
            and timezone.now() < self.expires_at
        )

    @staticmethod
    def issue(phone: str) -> "OtpCode":
        """Invalidate older codes for this phone, issue a fresh one.
        Unique together with (phone, consumed), so re-issuing with the
        fixed stub code is fine."""
        OtpCode.objects.filter(phone=phone, consumed=False).update(consumed=True)
        return OtpCode.objects.create(
            phone=phone,
            code=settings.OTP_STUB,
            expires_at=timezone.now()
            + timedelta(seconds=settings.OTP_TTL_SECONDS),
        )
