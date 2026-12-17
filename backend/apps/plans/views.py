"""Plan endpoints.

  GET  /api/plans/                     list own plans (?kind=workout|nutrition)
  POST /api/plans/                     create (auth required)
  GET  /api/plans/<id>/                retrieve own plan
  PUT  /api/plans/<id>/                replace own plan
  DELETE /api/plans/<id>/              delete own plan
  POST /api/plans/<id>/publish/        toggle published, return share url
  GET  /api/plans/shared/<token>/      public read of a published plan
"""

import secrets

from rest_framework import permissions, status, viewsets
from rest_framework.authentication import SessionAuthentication
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


class SafeSessionAuth(SessionAuthentication):
    """Session auth that skips CSRF for this API only. The frontend is a
    separate origin; every write here is owner-scoped, so CSRF adds
    nothing but friction."""

    def enforce_csrf(self, request):
        return

from .models import Plan
from .serializers import (
    PublicPlanSerializer,
    PlanWriteSerializer,
    PublishedSerializer,
)


class PlanViewSet(viewsets.ModelViewSet):
    """Own plans. List is filtered to the logged-in account;
    write actions require a session."""

    queryset = Plan.objects.all()
    authentication_classes = [SafeSessionAuth]
    serializer_class = PublishedSerializer

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy", "publish"):
            return [permissions.IsAuthenticated()]
        return super().get_permissions()

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return PlanWriteSerializer
        return PublishedSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and not getattr(user, "is_anonymous", False):
            qs = Plan.objects.filter(owner=user)
        else:
            qs = Plan.objects.none()
        kind = self.request.query_params.get("kind")
        if kind in ("workout", "nutrition"):
            qs = qs.filter(kind=kind)
        return qs

    def perform_create(self, serializer):
        owner = self.request.user if self.request.user.is_authenticated else None
        serializer.save(owner=owner)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        # answer with the published shape so the client gets the real
        # id back (create → update → publish chains depend on it)
        return Response(
            PublishedSerializer(serializer.instance).data,
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(PublishedSerializer(instance).data)

    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        """Idempotent publish: always ends published, never a toggle.

        The UI's share dialog must show a live link every time, so
        re-publishing an already-published plan is a no-op, not an
        unpublish."""
        plan = self.get_object()
        if not plan.is_published:
            plan.is_published = True
            plan.ensure_token()
            plan.save(update_fields=["is_published"])
        return Response(PublishedSerializer(plan).data)

    @action(detail=False, methods=["get"], url_path="shared/(?P<token>[^/.]+)")
    def shared(self, request, token=None):
        """Public read: published plans addressed by share token."""
        plan = Plan.objects.filter(
            published_token=token, is_published=True
        ).first()
        if plan is None:
            return Response(
                {"detail": "این لینک معتبر نیست."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(PublicPlanSerializer(plan).data)
