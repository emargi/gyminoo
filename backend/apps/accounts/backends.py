"""Authentication backend for phone-based (no-password) accounts."""

from django.contrib.auth.backends import BaseBackend

from .models import Account


class PhoneAuthBackend(BaseBackend):
    def authenticate(self, request, phone=None, **kwargs):
        if phone is None:
            return None
        try:
            account = Account.objects.get(phone=phone, is_active=True)
        except Account.DoesNotExist:
            return None
        return account

    def get_user(self, user_id):
        try:
            return Account.objects.get(pk=user_id)
        except Account.DoesNotExist:
            return None
