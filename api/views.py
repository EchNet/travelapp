from django.shortcuts import render
from django.urls import reverse
from geopy.geocoders import Nominatim
from geom import GeoPoint
from google.connectors import PlacesApiConnector
import logging
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.views import APIView
from urllib.parse import urlencode


def build_url(name, query_params=None, args=None, kwargs=None):
  base_url = reverse(name, args=args, kwargs=kwargs)
  if query_params:
    return f"{base_url}?{urlencode(query_params)}"
  return base_url


@api_view(['GET'])
def api_home(request):
  return Response({'message': 'Hello, World.'})


@api_view(['GET', 'POST'])
def reverse_geo_view(request):
  """
    API endpoint to fetch the location name based on latitude and longitude.
  """
  latitude = request.data.get("lat") or request.GET.get("lat")
  longitude = request.data.get("lng") or request.GET.get("lng")

  if latitude is None or longitude is None:
    return Response({"error": "Latitude and longitude are required."},
                    status=status.HTTP_400_BAD_REQUEST)

  # Use geopy to reverse geocode
  geolocator = Nominatim(user_agent="TravelApp Development")
  try:
    location = geolocator.reverse((latitude, longitude))
  except Exception as e:
    return Response({
        "error": "Geocoding failed.",
        "details": str(e)
    },
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR)

  if location:
    return Response(location.raw, status=status.HTTP_200_OK)
  else:
    return Response({"error": "Unable to determine location."}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def open_nearby_activities_stream(request):
  """
    API endpoint to initiate the fetching of nearby activities based on geolocation.
  """
  import time
  latitude = request.data.get("lat")
  longitude = request.data.get("lng")
  if latitude is None or longitude is None:
    return Response({"error": "Latitude and longitude are required."},
                    status=status.HTTP_400_BAD_REQUEST)
  time.sleep(1)
  return Response({"stream_id": f"{latitude},{longitude}"}, status=status.HTTP_200_OK)


@api_view(['GET'])
def read_nearby_activities_stream(request, stream_id):
  """
    API endpoint to fetch of nearby activities based on geolocation.
  """
  [lat, lng] = stream_id.split(",")
  activities = PlacesApiConnector.get_places_by_geo(GeoPoint(lat, lng))

  page = 0
  PAGE_SIZE = 10
  start_index = PAGE_SIZE * page
  end_index = start_index + PAGE_SIZE

  response_data = {
      "lat": 0,
      "lng": 0,
      "where": "Here",
      "when": "Now",
      "activities": activities[start_index:end_index],
      "final": True,
  }

  return Response(response_data, status=status.HTTP_200_OK)
