"""
  URL configuration.
"""
from django.contrib import admin
from django.conf import settings
from django.conf.urls import include
from django.conf.urls.static import static
from django.http import HttpResponse
from django.urls import path
from django.template.loader import render_to_string
from django.views.generic import TemplateView
from django.views.generic.base import RedirectView


def js_template_view(request, filename):
  try:
    content = render_to_string(f"js/{filename}.js", context={}, request=request)
    return HttpResponse(content, content_type='application/javascript')
  except Exception as e:
    return HttpResponse(f'Error: {str(e)}', status=404)


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("api.urls")),
    path("", RedirectView.as_view(url="/app/", permanent=True)),  # Redirect root to /app/
    path("app/", TemplateView.as_view(template_name="app.html"), name="app"),
    path("app/<str:slug>/", TemplateView.as_view(template_name="app.html"), name="app2"),
    path("app/<str:slug>/<str>", TemplateView.as_view(template_name="app.html"), name="app3"),
    path("coming-soon",
         TemplateView.as_view(template_name="coming-soon.html"),
         name="coming-soon"),
    path("js/<str:filename>.js", js_template_view, name="js_file"),
]
if settings.DEBUG:
  urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
