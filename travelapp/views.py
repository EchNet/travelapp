import json
import logging

from django.conf import settings
from django.views.generic import TemplateView
from rest_framework.response import Response

logger = logging.getLogger(__name__)


class HomeView(TemplateView):
  """
    The home page, which houses the app.
  """
  template_name = "travelapp/home.html"

  def get_context_data(self, **kwargs):
    context = super().get_context_data(**kwargs)
    context.update({
        "environment": [{
            "key": "DEBUG",
            "value": "true" if settings.DEBUG else "false"
        }, {
            "key": "SUPPORT_EMAIL",
            "value": "travelapp@ech.net"
        }],
        "stylesheets":
        None,
        "scripts":
        None,
        "user":
        self.request.user,
    })
    return context
