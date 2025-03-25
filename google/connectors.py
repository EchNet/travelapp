from django.conf import settings
import requests

GOOGLE_API_KEY = settings.GOOGLE_API_KEY

PLACES_BY_GEO_URL_FORMAT = (
    "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    "?location={latitude},{longitude}&radius={radius}&type={place_type}&key={api_key}")

USEFUL_PLACE_TYPES = (
    "tourist_attraction",
    "museum",
    "park",
    "amusement_park",
    "aquarium",
    "zoo",
    "art_gallery",
)


class PlacesByGeoConnector:

  @classmethod
  def get_places_by_geo(cls, geo_point):

    params = {
        "latitude": geo_point.latitude,
        "longitude": geo_point.longitude,
        "radius": 5000,
        "place_type": "tourist_attraction",
        "api_key": GOOGLE_API_KEY,
    }
    url = PLACES_BY_GEO_URL_FORMAT.format(**params)
    headers = {"User-Agent": "ech.net travel app prototype (travelapp@ech.net)"}
    response = requests.post(url, headers=headers)
    response.raise_for_status()
    data = response.json()
    return data.get("results", [])
