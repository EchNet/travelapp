import requests


class WikipediaContentConnector:
  HTML_URL_FORMAT = "https://en.wikipedia.org/w/rest.php/v1/page/{}/html"
  USER_AGENT = "ech.net travel app prototype (ech@ech.net)"

  @staticmethod
  def get_page_content(title):
    url = self.HTML_URL_FORMAT.format(title)
    response = requests.get(url, headers={"User-Agent": self.USER_AGENT})
    return response.text


class WikipediaApiConnector:
  API_URL = "https://en.wikipedia.org/w/api.php"

  @classmethod
  def get_points_of_interest(cls, center, radius):
    return cls._query_points_of_interest_in_range_(center, radius)

  @classmethod
  def _query_points_of_interest_in_range_(cls, center, radius):
    RESULTS_LIMIT = 160

    lat = center.lat
    lng = center.lng

    # Make the request.
    response = requests.get(
        cls.API_URL,
        params={
            "action": "query",
            "list": "geosearch",
            "gscoord": f"{lat}|{lng}",
            "gsradius": radius,  # Radius in meters
            "gslimit": RESULTS_LIMIT,  # Limit number of results
            "format": "json",
        })

    # Expect JSON.
    return cls._check_response_data_(response.json(), "query", "geosearch")

  @classmethod
  def _check_response_data_(cls, response_json, *keys):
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

  @classmethod
  def get_page_categories(cls, pageid):
    # Get categories for the given page.
    RESULTS_LIMIT = 30

    response = requests.get(cls.API_URL,
                            params={
                                "action": "query",
                                "pageids": pageid,
                                "prop": "categories",
                                "cllimit": RESULTS_LIMIT,
                                "format": "json",
                            })

    # Expect JSON.
    category_data = cls._check_response_data_(response.json(), "query", "pages")
    from pprint import pp
    pp(category_data)

    for _pageid, pageinfo in category_data.items():
      if _pageid == str(pageid):
        return pageinfo["categories"] if "categories" in pageinfo else []

    raise Exception(f"No results returned for {pageid}")
