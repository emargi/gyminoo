from django.contrib import admin

from .models import Plan


@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):
    list_display = (
        "__str__", "owner", "kind", "title", "athlete",
        "goal", "is_published", "updated_at",
    )
    list_filter = ("kind", "is_published", "goal", "level", "created_at")
    search_fields = ("title", "athlete", "data")
    date_hierarchy = "created_at"
    readonly_fields = ("created_at", "updated_at", "published_token", "summary")
    list_select_related = ("owner",)
    fieldsets = (
        (None, {"fields": ("owner", "kind", "title", "athlete", "goal", "level")}),
        ("انتشار", {"fields": ("is_published", "published_token")}),
        ("داده برنامه", {"fields": ("data",), "classes": ("collapse",)}),
        ("زمان", {"fields": ("created_at", "updated_at", "summary")}),
    )

    @admin.display(description="خلاصه")
    def summary(self, obj: Plan) -> str:
        return obj.summary
