import requests


class WikipediaContentConnector:
  HTML_BY_TITLE_URL_FORMAT = "https://en.wikipedia.org/w/rest.php/v1/page/{}/html"
  HTML_BY_PAGEID_URL = f"https://en.wikipedia.org/w/api.php"
  USER_AGENT = "ech.net travel app prototype (ech@ech.net)"

  @classmethod
  def get_page_title_and_content(cls, pageid):
    response = requests.get(cls.HTML_BY_PAGEID_URL,
                            params={
                                "action": "query",
                                "prop": "extracts",
                                "pageids": pageid,
                                "format": "json",
                                "explaintext": True,
                            },
                            headers={"User-Agent": cls.USER_AGENT})
    response.raise_for_status()
    data = response.json()
    page_info = data["query"]["pages"][str(pageid)]
    return page_info["title"], page_info["extract"]

  @classmethod
  def get_page_content(cls, **kwargs):
    pageid = kwargs.get("pageid")
    title = kwargs.get("title")
    if pageid is None and title is None:
      raise ValueError("One of (pageid, title) must be provided.")
    if pageid:
      response = requests.get(cls.HTML_BY_PAGEID_URL,
                              params={
                                  "action": "query",
                                  "prop": "extracts",
                                  "pageids": pageid,
                                  "format": "json",
                                  "explaintext": True,
                              },
                              headers={"User-Agent": cls.USER_AGENT})
      response.raise_for_status()
      data = response.json()
      return data["query"]["pages"][str(pageid)]["extract"]
    else:
      url = cls.HTML_BY_TITLE_URL_FORMAT.format(title)
      response = requests.get(url, headers={"User-Agent": cls.USER_AGENT})
      response.raise_for_status()
      return response.text


class WikipediaApiConnector:
  API_URL = "https://en.wikipedia.org/w/api.php"
  USER_AGENT = "ech.net travel app prototype (ech@ech.net)"
  HEADERS = {"User-Agent": USER_AGENT}

  @classmethod
  def get_points_of_interest(cls, center, radius_in_meters=20000):

    def decorate(poi):
      decorated_poi = {}
      decorated_poi.update(poi)
      decorated_poi.update({"poi_id": f"we:{poi['pageid']}"})
      return decorated_poi

    poi_list = cls._query_points_of_interest_in_range_(center, radius_in_meters)
    return [decorate(poi) for poi in poi_list]

  @classmethod
  def _query_points_of_interest_in_range_(cls, center, radius):
    RESULTS_LIMIT = 160

    lat = center.lat
    lng = center.lng

    print(f"Querying  {lat} {lng}")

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
        },
        headers=cls.HEADERS)
    response.raise_for_status()

    print(f"Got result")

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
    RESULTS_LIMIT = 60

    response = requests.get(cls.API_URL,
                            params={
                                "action": "query",
                                "pageids": pageid,
                                "prop": "categories",
                                "cllimit": RESULTS_LIMIT,
                                "format": "json",
                            },
                            headers=cls.HEADERS)
    response.raise_for_status()

    # Expect JSON.
    category_data = cls._check_response_data_(response.json(), "query", "pages")

    for _pageid, pageinfo in category_data.items():
      if _pageid == str(pageid):
        categories = pageinfo["categories"] if "categories" in pageinfo else []
        titles = [category["title"] for category in categories]
        return [t[9:] if t.startswith("Category:") else t for t in titles]

    return []
