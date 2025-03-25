import requests


class AllEventsConnector:
  EVENT_BY_GEO_URL_FORMAT = \
    "https://api.allevents.in/events/geo/?latitude={latitude}&longitude={longitude}&radius={radius}"
  LATITUDE = "latitude"
  LONGITUDE = "longitude"
  RADIUS = "radius"
  PAGE = "page"
  CATEGORY = "category"
  PARAMS = (LATITUDE, LONGITUDE, RADIUS, PAGE, CATEGORY)

  USER_AGENT = "ech.net travel app prototype (travelapp@ech.net)"

  @classmethod
  def get_events_by_geo(cls, latitude, longitude):
    params = {cls.LATITUDE: latitude, cls.LONGITUDE: longitude, cls.RADIUS: 10}
    url = cls.EVENT_BY_GEO_URL_FORMAT.format(**params)
    headers = {
        "Cache-Control": "no-cache",
        "User-Agent": cls.USER_AGENT,
        "Ocp-Apim-Subscription-Key": "???"
    }
    response = requests.post(url, headers=headers)
    response.raise_for_status()
    data = response.json()
    return data


AllEventsConnector.get_events_by_geo(25.7617, 80.1918)
