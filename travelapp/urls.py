"""
  URL configuration for travelapp project.
"""
from django.contrib import admin
from django.conf import settings
from django.conf.urls import include
from django.conf.urls.static import static
from django.http import HttpResponse
from django.urls import path
from django.template.loader import render_to_string
from . import views


def js_template_view(request, filename):
  print('js_template_view', filename)
  try:
    content = render_to_string(f'travelapp/js/{filename}.js')
    return HttpResponse(content, content_type='application/javascript')
  except Exception as e:
    return HttpResponse(f'Error: {str(e)}', status=404)


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include("api.urls")),
    path('', views.HomeView.as_view(), name='home'),
    path('js/<str:filename>.js', js_template_view, name='js_file'),
]
if settings.DEBUG:
  urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
