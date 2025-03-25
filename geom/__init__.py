import math


def validate_latitude(latitude):
  try:
    latitude = float(latitude)
  except ValueError:
    raise Exception(f"Not a valid latitude value: {latitude}")
  if latitude < -90.0 or latitude > 90.0:
    raise Exception(f"Latitude value out of range: {latitude}")
  return latitude


def validate_longitude(longitude):
  try:
    longitude = float(longitude)
  except ValueError:
    raise Exception(f"Not a valid longitude value: {longitude}")
  if longitude < -180.0 or longitude > 180.0:
    raise Exception(f"Longitude value out of range: {longitude}")
  return longitude


class GeoPoint:

  def __init__(self, lat, lng):

    if lat is None or lng is None:
      raise Exception("usage: GeoPoint(lat=45.0, lng=50.0)")

    self._lat = validate_latitude(lat)
    self._lng = validate_longitude(lng)

  @property
  def lat(self):
    return self._lat

  @property
  def lng(self):
    return self._lng

  @property
  def latitude(self):
    return self._lat

  @property
  def longitude(self):
    return self._lng

  def __str__(self):
    return f"({self.lat},{self.lng})"

  def distance_to(self, other):
    """
    Calculates distance between two latitude/longitude points using the Haversine formula.
    Returns distance in meters.
    """
    lat1 = self.lat
    lat2 = other.lat
    lng1 = self.lng
    lng2 = other.lng

    R = 6371000  # Radius of the Earth in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lng2 - lng1)

    a = math.sin(
        delta_phi / 2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

  @staticmethod
  def distance_between(lat1, lng1, lat2, lng2):
    return GeoPoint(lat1, lng1).distance_to(GeoPoint(lat2, lng2))
