import requests

API_URL = "https://en.wikipedia.org/w/api.php"


class WikipediaConnector:

  instance = None

  def __init__(self):
    WikipediaConnector.instance = self

  @staticmethod
  def get_points_of_interest(center, radius):
    connector = WikipediaConnector.instance or WikipediaConnector()
    return connector._get_points_of_interest_(center, radius)

  def _get_points_of_interest_(self, center, radius):
    RESULTS_LIMIT = 160

    lat = center.lat
    lng = center.lng

    # Make the request.
    response = requests.get(
        API_URL,
        params={
            "action": "query",
            "list": "geosearch",
            "gscoord": f"{lat}|{lng}",
            "gsradius": radius,  # Radius in meters
            "gslimit": RESULTS_LIMIT,  # Limit number of results
            "format": "json",
        })

    # Expect JSON.
    pages = self._check_response_data_(response.json(), "query", "geosearch")

    # Get categories for each page and apply filtering.
    return self._categorize_pages_(pages)

  def _check_response_data_(self, response_json, *keys):
    # Check that the response JSON has the expected top-level structure.
    data = response_json

    for key in keys:
      if key not in data:
        if "error" in data and "info" in data["error"]:
          errmsg = data["error"]["info"]
        else:
          errmsg = f"Unexpected bad response from wikipedia API - expected {key}"
        raise Exception(errmsg)
      data = data[key]

    return data

  def _categorize_pages_(self, pages):
    pagemap = {str(page["pageid"]): page for page in pages}
    pageids = [str(page["pageid"]) for page in pages]

    MAX_CHUNK_SIZE = 30  # A limit imposed by wikipedia.

    while len(pageids) > 0:
      chunksize = min(len(pageids), MAX_CHUNK_SIZE)
      chunk = pageids[:chunksize]
      pageids = pageids[chunksize:]

      response = requests.get(API_URL,
                              params={
                                  "action": "query",
                                  "pageids": "|".join(chunk),
                                  "prop": "categories",
                                  "cllimit": 501,
                                  "format": "json",
                              })

      # Expect JSON.
      category_data = self._check_response_data_(response.json(), "query", "pages")

      for pageid, pageinfo in category_data.items():
        if "categories" in pageinfo:
          pagemap[pageid]["categories"] = pageinfo["categories"]

    def keep(page):
      return True
      if page["title"]:
        return True
      if any(category["title"].startswith("Category:Towns ") for category in page["categories"]):
        return False
      return False

    return [page for page in pages if keep(page)]
