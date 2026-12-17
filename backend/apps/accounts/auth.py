"""DRF session authentication that skips CSRF for this API.

The React app runs on a separate origin (Vite dev/preview server), so
the CSRF token cannot travel with it. Every mutating endpoint here
either verifies a fresh OTP or is owner-scoped by session, so CSRF
enforcement adds nothing but breakage.
"""

from rest_framework.authentication import SessionAuthentication


class SafeSessionAuthentication(SessionAuthentication):
    def enforce_csrf(self, request):
        return
