"""Serializers for phone OTP auth. Payloads mirror the frontend types."""

from rest_framework import serializers

from .models import Account, is_valid_phone, normalize_phone


class AccountSerializer(serializers.ModelSerializer):
    """The Account shape the frontend expects (camelCase keys)."""

    id = serializers.CharField(read_only=True)
    firstName = serializers.CharField(source="first_name")
    lastName = serializers.CharField(source="last_name")
    createdAt = serializers.DateTimeField(source="created_at")

    class Meta:
        model = Account
        fields = ["id", "phone", "firstName", "lastName", "createdAt"]


class PhoneSerializer(serializers.Serializer):
    phone = serializers.CharField()

    def validate_phone(self, value: str) -> str:
        phone = normalize_phone(value)
        if not is_valid_phone(phone):
            raise serializers.ValidationError(
                "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود."
            )
        return phone


class SignUpSerializer(PhoneSerializer):
    firstName = serializers.CharField(max_length=80)
    lastName = serializers.CharField(max_length=80, required=False, allow_blank=True)

    def validate_firstName(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("نام نمی‌تواند خالی باشد.")
        return value


class VerifyOtpSerializer(serializers.Serializer):
    phone = serializers.CharField()
    code = serializers.CharField(max_length=8)

    def validate_phone(self, value: str) -> str:
        return normalize_phone(value)
