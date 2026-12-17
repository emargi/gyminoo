"""Plan serializers.

Write payloads carry the full frontend plan document (camelCase,
including `id` as a client string); it is stored verbatim in `data`.
Read responses flatten the essentials out of `data` and return a
shareUrl built from `published_token`.
"""

from django.conf import settings
from rest_framework import serializers

from .models import Plan

FRONTEND_KEYS = (
    "id", "kind", "title", "athlete", "goal", "level",
    "weeks", "daysPerWeek", "notes", "days",
    "targets", "meals",
)


class PublishedSerializer(serializers.ModelSerializer):
    """Full plan for the owner."""

    data = serializers.JSONField()
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)
    published = serializers.BooleanField(source="is_published", read_only=True)
    shareUrl = serializers.SerializerMethodField()
    summary = serializers.CharField(read_only=True)

    class Meta:
        model = Plan
        fields = [
            "id", "data", "createdAt", "updatedAt",
            "published", "shareUrl", "summary",
        ]

    def get_shareUrl(self, plan: Plan) -> str | None:
        if not plan.is_published:
            return None
        return (
            f"{settings.FRONTEND_ORIGIN}/p/{plan.published_token}"
            if plan.published_token else None
        )


class PlanWriteSerializer(serializers.Serializer):
    """Create/update: the frontend sends the whole plan object.

    Responses use PublishedSerializer's shape (id, shareUrl,
    published) so callers can chain create → update → publish."""

    data = serializers.JSONField()

    def validate_data(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError("داده برنامه باید object باشد.")
        if value.get("kind") not in ("workout", "nutrition"):
            raise serializers.ValidationError("نوع برنامه نامعتبر است.")
        if not str(value.get("title", "")).strip():
            raise serializers.ValidationError("عنوان برنامه خالی است.")
        return value

    def _client_id(self) -> str:
        """The frontend plan's own id string. The API contract is
        (data.id ↔ row id) one-to-one per owner; enforcing it here
        stops duplicate rows when the client retries a create."""
        client_id = self.initial_data.get("data", {}).get("id")
        if not client_id:
            return ""
        return str(client_id)

    def _sync(self, plan: Plan):
        d = plan.data or {}
        plan.title = str(d.get("title", ""))[:200] or "بدون عنوان"
        plan.athlete = str(d.get("athlete", ""))[:200]
        goal = d.get("goal") or ""
        if isinstance(goal, str) and goal not in dict(plan._meta.get_field("goal").choices):
            goal = "سایر"
        plan.goal = goal
        level = d.get("level") or ""
        if level not in ("مبتدی", "متوسط", "پیشرفته"):
            level = ""
        plan.level = level

    def create(self, validated_data):
        data = validated_data["data"]
        owner = self.context["request"].user
        # idempotent create: one row per client id per owner
        client_id = self._client_id()
        if client_id and owner.is_authenticated:
            existing = Plan.objects.filter(
                owner=owner, data__id=client_id
            ).first()
            if existing is not None:
                return existing
        plan = Plan(
            kind=data["kind"],
            data=data,
            owner=owner if owner.is_authenticated else None,
        )
        self._sync(plan)
        plan.save()
        return plan

    def update(self, instance, validated_data):
        data = validated_data["data"]
        if data.get("kind") != instance.kind:
            raise serializers.ValidationError("نوع برنامه قابل تغییر نیست.")
        instance.data = data
        self._sync(instance)
        instance.save()
        return instance


class PublicPlanSerializer(serializers.ModelSerializer):
    """What the public /p/<token> page needs: the plan document only."""

    data = serializers.JSONField()

    class Meta:
        model = Plan
        fields = ["data"]
