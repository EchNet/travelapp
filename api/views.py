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
  latitude = request.data.get("latitude") or request.GET.get("latitude")
  longitude = request.data.get("longitude") or request.GET.get("longitude")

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


@api_view(['GET'])
def open_nearby_activities_stream(request):
  """
    API endpoint to initiate the fetching of nearby activities based on geolocation.
  """
  latitude = request.GET.get("latitude")
  longitude = request.GET.get("longitude")
  if latitude is None or longitude is None:
    return Response({"error": "Latitude and longitude are required."},
                    status=status.HTTP_400_BAD_REQUEST)

  read_url = build_url("activity_stream_read",
                       query_params={
                           "latitude": latitude,
                           "longitude": longitude,
                       })

  return Response({"read_url": read_url}, status=status.HTTP_200_OK)


@api_view(['GET'])
def read_nearby_activities_stream(request):
  """
    API endpoint to fetch of nearby activities based on geolocation.
  """
  latitude = request.GET.get("latitude")
  longitude = request.GET.get("longitude")
  if latitude is None or longitude is None:
    return Response({"error": "Latitude and longitude are required."},
                    status=status.HTTP_400_BAD_REQUEST)

  page = request.GET.get("page")
  if page is None:
    page = 0
  else:
    try:
      page = int(page)
    except ValueError:
      return Response({"error": f"Bad page value: {page}."}, status=status.HTTP_400_BAD_REQUEST)

  activities = PlacesApiConnector.get_places_by_geo(GeoPoint(latitude, longitude))

  PAGE_SIZE = 10
  start_index = PAGE_SIZE * page
  end_index = start_index + PAGE_SIZE

  response_data = {
      "activities": activities[start_index:end_index],
  }

  if len(activities) <= end_index:
    response_data.update({
        "read_url":
        build_url("activity_stream_read",
                  query_params={
                      "latitude": latitude,
                      "longitude": longitude,
                      "page": page + 1
                  })
    })

  return Response(response_data, status=status.HTTP_200_OK)
