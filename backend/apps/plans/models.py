"""Models for the two plan kinds.

Nested pieces (days, exercises, meals, food items) live as JSONB so the
stored document keeps the exact shape the frontend reads and writes —
one PUT replaces the whole plan, the way the local store works today.
Flat columns on top give the admin panel and reports something to filter.
"""

import secrets

from django.db import models

PLAN_KINDS = [("workout", "تمرینی"), ("nutrition", "غذایی")]

LEVELS = [("مبتدی", "مبتدی"), ("متوسط", "متوسط"), ("پیشرفته", "پیشرفته")]

GOALS = [
    ("هایپرتروفی", "هایپرتروفی"),
    ("قدرت", "قدرت"),
    ("استقامت", "استقامت"),
    ("کات", "کات"),
    ("حفظ", "حفظ"),
    ("سایر", "سایر"),
]


class Plan(models.Model):
    owner = models.ForeignKey(
        "accounts.Account",
        on_delete=models.CASCADE,
        related_name="plans",
        null=True,
        blank=True,
        verbose_name="مالک",
    )
    kind = models.CharField(
        max_length=10, choices=PLAN_KINDS, db_index=True, verbose_name="نوع"
    )
    title = models.CharField(max_length=200, verbose_name="عنوان")
    athlete = models.CharField(
        max_length=200, blank=True, verbose_name="ورزشکار"
    )
    goal = models.CharField(
        max_length=60, choices=GOALS, blank=True, verbose_name="هدف"
    )
    level = models.CharField(
        max_length=20, choices=LEVELS, blank=True, verbose_name="سطح"
    )
    is_published = models.BooleanField(
        default=False, db_index=True, verbose_name="منتشرشده"
    )
    published_token = models.CharField(
        max_length=32, unique=True, null=True, blank=True, db_index=True,
        verbose_name="توکن اشتراک",
    )
    # Full document — days/meals/exercises/food, exactly as the
    # frontend sends it. Kept verbatim so nothing is lost in transit.
    data = models.JSONField(default=dict, verbose_name="داده کامل برنامه")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ساخت")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="آخرین تغییر")

    class Meta:
        verbose_name = "برنامه"
        verbose_name_plural = "برنامه‌ها"
        ordering = ["-updated_at"]
        indexes = [
            models.Index(fields=["kind", "-updated_at"]),
            models.Index(fields=["owner", "kind"]),
        ]

    def ensure_token(self) -> str:
        if not self.published_token:
            self.published_token = secrets.token_urlsafe(16)
            Plan.objects.filter(pk=self.pk).update(
                published_token=self.published_token
            )
        return self.published_token

    def __str__(self) -> str:
        label = "تمرینی" if self.kind == "workout" else "غذایی"
        return f"{label} · {self.title}"

    # ---- derived summaries for the admin list ----

    @property
    def summary(self) -> str:
        if self.kind == "workout":
            days = self.data.get("days", [])
            sets = sum(
                len(e) for d in days for e in [d.get("exercises", [])]
            )
            ex = sum(len(d.get("exercises", [])) for d in days)
            return f"{len(days)} روز · {ex} حرکت · {sets} ست"
        meals = self.data.get("meals", [])
        kcal = 0
        for m in meals:
            for f in m.get("items", []):
                kcal += int(f.get("kcal") or 0)
        return f"{len(meals)} وعده · {kcal:,} کیلوکالری"
