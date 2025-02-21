from django.shortcuts import render
from geopy.geocoders import Nominatim
import logging
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.views import APIView
from wikipedia.connectors import WikipediaApiConnector
from geom import GeoPoint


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


@api_view(['GET', 'POST'])
def nearby_points_of_interest_view(request):
  """
    API endpoint to fetch nearby points of interest based on latitude and longitude.
  """
  latitude = request.data.get("latitude") or request.GET.get("latitude")
  longitude = request.data.get("longitude") or request.GET.get("longitude")

  if latitude is None or longitude is None:
    return Response({"error": "Latitude and longitude are required."},
                    status=status.HTTP_400_BAD_REQUEST)

  center = GeoPoint(latitude, longitude)
  radius = 10 * 1000

  pois = WikipediaApiConnector.get_points_of_interest(center, radius)
  pois = pois[:32]

  return Response(pois, status=status.HTTP_200_OK)
