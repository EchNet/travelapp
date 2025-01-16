from django.urls import path
from . import views

urlpatterns = [
    path('', views.api_home),
    path('revgeo', views.reverse_geo_view),
]
