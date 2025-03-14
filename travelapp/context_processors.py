from django.conf import settings


def global_context(request):
  return {
      "DEBUG": settings.DEBUG,
      "SUPPORT_EMAIL": "travelapp@ech.net",
      "GOOGLE_API_KEY": settings.GOOGLE_API_KEY,
      "GOOGLE_MAP_ID": settings.GOOGLE_MAP_ID,
  }
