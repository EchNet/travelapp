from django.urls import path
from .consumers import PointsOfInterestConsumer

websocket_urlpatterns = [
    path("ws/", PointsOfInterestConsumer.as_asgi()),
]
