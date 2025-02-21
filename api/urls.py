from django.urls import path
from . import views

urlpatterns = [
    path('', views.api_home),
    path('pois/', views.nearby_points_of_interest_view, name="pois"),
    path('revgeo', views.reverse_geo_view),
]
