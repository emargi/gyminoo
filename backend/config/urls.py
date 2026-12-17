from django.contrib import admin
from django.urls import include, path

from apps.plans.views import PlanViewSet

plans_list = PlanViewSet.as_view({"get": "list", "post": "create"})
plans_detail = PlanViewSet.as_view(
    {"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"}
)
plans_publish = PlanViewSet.as_view({"post": "publish"})

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/plans/", plans_list, name="plan-list"),
    path(
        "api/plans/shared/<str:token>/",
        PlanViewSet.as_view({"get": "shared"}),
        name="plan-shared",
    ),
    path("api/plans/<int:pk>/", plans_detail, name="plan-detail"),
    path("api/plans/<int:pk>/publish/", plans_publish, name="plan-publish"),
]
