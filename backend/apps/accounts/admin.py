from django.contrib import admin

from .models import Account, OtpCode


@admin.register(Account)
class AccountAdmin(admin.ModelAdmin):
    list_display = ("__str__", "first_name", "last_name", "phone", "is_active", "created_at")
    list_filter = ("is_active", "created_at")
    search_fields = ("phone", "first_name", "last_name")
    readonly_fields = ("created_at", "updated_at")
    ordering = ("-created_at",)


@admin.register(OtpCode)
class OtpCodeAdmin(admin.ModelAdmin):
    list_display = ("phone", "code", "consumed", "expires_at", "created_at")
    list_filter = ("consumed", "created_at")
    search_fields = ("phone", "code")
    readonly_fields = ("phone", "code", "expires_at", "created_at")
    ordering = ("-created_at",)

    def has_add_permission(self, request):
        return False
