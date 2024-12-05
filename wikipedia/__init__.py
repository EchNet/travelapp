import requests


class WikipediaConnector:

  def get_points_of_interest(center, radius):
    GEOSEARCH_URL = "https://en.wikipedia.org/w/api.php"
    GEOSEARCH_RESULTS_LIMIT = 60

    lat = center.lat
    lng = center.lng

    # Make the request.
    response = requests.get(
        GEOSEARCH_URL,
        params={
            "action": "query",
            "list": "geosearch",
            "gscoord": f"{lat}|{lng}",
            "gsradius": radius,  # Radius in meters
            "gslimit": GEOSEARCH_RESULTS_LIMIT,  # Limit number of results
            "format": "json"
        })

    # Expect JSON.
    data = response.json()

    # Check for geosearch results
    if "query" not in data or "geosearch" not in data["query"]:
      raise Exception("Unexpected bad response from wikipedia API")

    # Extract points of interest and calculate distance
    return data["query"]["geosearch"]
