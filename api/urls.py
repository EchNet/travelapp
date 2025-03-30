from django.urls import path
from . import views

urlpatterns = [
    path('', views.api_home),
    path('ao', views.open_nearby_activities_stream),
    path('ar/<str:stream_id>', views.read_nearby_activities_stream, name="activity_stream_read"),
    path('revgeo', views.reverse_geo_view),
]
