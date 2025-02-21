import logging

from django.conf import settings
from django.views.generic import TemplateView

logger = logging.getLogger(__name__)


class HomeView(TemplateView):
  """
    The home page, which houses the app.
  """
  template_name = "travelapp/home.html"

  def get_context_data(self, **kwargs):
    context = super().get_context_data(**kwargs)
    context.update({
        "DEBUG": settings.DEBUG,
        "SUPPORT_EMAIL": "travelapp@ech.net",
        "GOOGLE_API_KEY": settings.GOOGLE_API_KEY,
    })
    return context
